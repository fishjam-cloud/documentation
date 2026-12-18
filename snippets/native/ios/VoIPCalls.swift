import FishjamClient
import SwiftUI
import UIKit

// docs:start app-delegate
final class CallsAppDelegate: NSObject, UIApplicationDelegate {
    func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
        VoIP.registerForVoIPPushes()
        return true
    }
}
// docs:end app-delegate

// docs:start app-delegate-adaptor
struct CallsApp: App {
    @UIApplicationDelegateAdaptor(CallsAppDelegate.self) private var appDelegate

    var body: some Scene {
        WindowGroup {
            Text("Calls")
                .onContinueUserActivity("INStartCallIntent", perform: forwardCall)
                .onContinueUserActivity("INStartAudioCallIntent", perform: forwardCall)
                .onContinueUserActivity("INStartVideoCallIntent", perform: forwardCall)
        }
    }

    private func forwardCall(_ activity: NSUserActivity) {
        VoIP.handleContinueUserActivity(activity)
    }
}
// docs:end app-delegate-adaptor

// docs:start push-token
func reportPushToken(send: (String) async -> Void) async {
    let events = VoIP.shared.events
    if let token = VoIP.shared.token {
        await send(token)
    }
    for await event in events {
        if case .tokenUpdated(let token) = event {
            await send(token)
        }
    }
}
// docs:end push-token

// docs:start call-controller
@MainActor
final class CallController {
    let client: FishjamClient
    /// Asks your backend for a peer token for the call's room.
    let fetchPeerToken: (_ roomName: String) async throws -> String

    init(
        client: FishjamClient,
        fetchPeerToken: @escaping (_ roomName: String) async throws -> String
    ) {
        self.client = client
        self.fetchPeerToken = fetchPeerToken
    }

    func run() async {
        let events = VoIP.shared.events
        // The user may have answered before this ran, for example from a killed app.
        if VoIP.shared.callStatus == .connecting,
           let call = VoIP.shared.currentCall, !call.isOutgoing {
            await answer(call)
        }
        for await event in events {
            switch event {
            case .answered(let call):
                await answer(call)
            case .ended:
                await leave()
            case .muteChanged(let muted):
                await setMicrophone(on: !muted)
            default:
                break
            }
        }
    }

    private func answer(_ call: VoIPCurrentCall) async {
        // The check in run() and the event can both report the same call.
        if client.peerStatus == .connecting || client.peerStatus == .connected {
            return
        }
        do {
            let peerToken = try await fetchPeerToken(call.roomName)
            try await client.joinRoom(peerToken: peerToken)
            await VoIP.shared.reportConnected()
            await startMedia(video: call.isVideo)
        } catch {
            await VoIP.shared.reportConnectFailed()
        }
    }

    private func startMedia(video: Bool) async {
        do {
            _ = try await client.startMicrophone()
            if video {
                _ = try await client.startCamera()
            }
        } catch {
            print("Couldn't start the call media: \(error)")
        }
    }

    private func setMicrophone(on: Bool) async {
        do {
            if on {
                _ = try await client.startMicrophone()
            } else {
                try await client.stopMicrophone()
            }
        } catch {
            print("Couldn't apply the mute from the call UI: \(error)")
        }
    }

    private func leave() async {
        // Leaving the room doesn't stop the microphone.
        try? await client.stopMicrophone()
        try? await client.stopCamera()
        client.leaveRoom()
    }
}
// docs:end call-controller

// docs:start outgoing-call
extension CallController {
    func call(_ handle: String, roomName: String) async {
        do {
            try await VoIP.shared.startCall(to: handle, roomName: roomName)
            // Ask your backend to send the VoIP push to `handle` here.
            let peerToken = try await fetchPeerToken(roomName)
            try await client.joinRoom(peerToken: peerToken)
            // The call connects when the other side joins the room.
            for await room in client.$roomState.values {
                if VoIP.shared.callStatus != .connecting { return }
                if !room.remotePeers.isEmpty { break }
            }
            await VoIP.shared.reportConnected()
            await startMedia(video: false)
        } catch {
            await VoIP.shared.reportConnectFailed()
        }
    }
}
// docs:end outgoing-call

// docs:start end-call
func hangUp() async {
    await VoIP.shared.endCall()
}
// docs:end end-call

// docs:start end-on-peer-left
func endWhenOtherPeerLeaves(client: FishjamClient) async {
    var otherPeerJoined = false
    for await room in client.$roomState.values {
        guard VoIP.shared.callStatus == .active else {
            otherPeerJoined = false
            continue
        }
        if !room.remotePeers.isEmpty {
            otherPeerJoined = true
        } else if otherPeerJoined {
            otherPeerJoined = false
            await VoIP.shared.endCall(reason: .remote)
        }
    }
}
// docs:end end-on-peer-left

func redial(controller: CallController) async {
    // docs:start redial
    if let intent = VoIP.shared.pendingCallIntent {
        VoIP.shared.clearCallIntent()
        await controller.call(intent.handle, roomName: UUID().uuidString)
    }
    // docs:end redial
}

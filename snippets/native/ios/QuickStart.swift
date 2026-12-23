import SwiftUI

// docs:start constants
import FishjamClient

let fishjamId = "your-fishjam-id"
let sandboxApiUrl = "your-sandbox-api-url"
// docs:end constants

// docs:start content-view
struct ContentView: View {
    @StateObject private var client = FishjamClient(fishjamId: fishjamId)

    var body: some View {
        VStack {
            StatusText(status: client.peerStatus)
            if client.peerStatus == .idle {
                Button("Join the room") {
                    Task { await join() }
                }
            } else if client.peerStatus == .connected {
                Button("Leave the room") {
                    client.leaveRoom()
                }
            }
            ScrollView {
                if let camera = client.roomState.localPeer?.cameraTrack?.videoTrack {
                    VideoView(track: camera, mirror: true)
                        .frame(height: 240)
                }
                ForEach(client.roomState.remotePeers, id: \.id) { peer in
                    if let video = peer.cameraTrack?.videoTrack {
                        VideoView(track: video, objectFit: .cover)
                            .frame(height: 240)
                    }
                }
            }
        }
        .padding()
    }

    // The quick start shows this method empty in Step 4 and filled in Step 5.
    // docs:start join
    private func join() async {
        do {
            let sandbox = SandboxApi(sandboxApiUrl: sandboxApiUrl)
            let peerToken = try await sandbox.getSandboxPeerToken(
                roomName: "quick-start",
                peerName: UUID().uuidString
            )
            _ = await client.initializeDevices()
            try await client.joinRoom(peerToken: peerToken)
        } catch {
            print("Couldn't join the room: \(error.localizedDescription)")
        }
    }
    // docs:end join
}
// docs:end content-view

// docs:start status-text
struct StatusText: View {
    let status: PeerStatus

    var body: some View {
        switch status {
        case .idle:
            Text("Not connected")
        case .connecting:
            Text("Connecting…")
        case .connected:
            Text("Connected")
        case let .error(failure):
            Text("Connection failed: \(failure.message)")
        }
    }
}
// docs:end status-text

import FishjamClient
import SwiftUI

func joinWithCallKit(client: FishjamClient, peerToken: String) async throws {
    // docs:start callkit-config
    client.callKitConfig = CallKitConfig(displayName: "Team standup", isVideo: true)
    try await client.joinRoom(peerToken: peerToken)
    // docs:end callkit-config
}

// docs:start callkit-events
func handleCallKitEvents(client: FishjamClient) async {
    for await event in CallKit.shared.events {
        switch event {
        case .muted(let muted):
            do {
                if muted {
                    try await client.stopMicrophone()
                } else {
                    _ = try await client.startMicrophone()
                }
            } catch {
                print("Couldn't apply the mute from the call UI: \(error)")
            }
        case .ended(.local):
            // Leaving the room doesn't stop the camera and microphone.
            try? await client.stopMicrophone()
            try? await client.stopCamera()
            client.leaveRoom()
        case .failed(let message):
            print("CallKit refused the call: \(message)")
        default:
            break
        }
    }
}
// docs:end callkit-events

struct CallKitEventsView: View {
    @ObservedObject var client: FishjamClient

    var body: some View {
        // docs:start callkit-events-task
        Text("In a call")
            .task { await handleCallKitEvents(client: client) }
        // docs:end callkit-events-task
    }
}

func callKitManually() {
    // docs:start callkit-manual
    // Once the client is connected:
    do {
        try CallKit.shared.startSession(
            CallKitConfig(displayName: "Team standup", isVideo: true)
        )
    } catch {
        print("The display name is empty: \(error)")
    }

    // After you leave the room:
    CallKit.shared.endSession()
    // docs:end callkit-manual
}

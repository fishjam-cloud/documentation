import FishjamClient
import SwiftUI

// docs:start create-client
struct CallView: View {
    @StateObject private var client = FishjamClient(fishjamId: "your-fishjam-id")

    var body: some View {
        ConnectionStatusView(client: client)
    }
}
// docs:end create-client

func sandboxPeerToken() async throws -> String {
    // docs:start sandbox-token
    let sandbox = SandboxApi(sandboxApiUrl: "your-sandbox-api-url")
    let peerToken = try await sandbox.getSandboxPeerToken(
        roomName: "room",
        peerName: "user"
    )
    // docs:end sandbox-token
    return peerToken
}

func join(client: FishjamClient, peerToken: String) async {
    // docs:start join-room
    do {
        try await client.joinRoom(
            peerToken: peerToken,
            peerMetadata: ["name": .string("Alice")]
        )
    } catch let error as JoinRoomError {
        print("Couldn't join the room: \(error.message)")
    } catch {
        print("Couldn't join the room: \(error.localizedDescription)")
    }
    // docs:end join-room
}

// docs:start peer-status
struct ConnectionStatusView: View {
    @ObservedObject var client: FishjamClient

    var body: some View {
        switch client.peerStatus {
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
// docs:end peer-status

struct EventsView: View {
    let client: FishjamClient

    var body: some View {
        // docs:start events
        Text("Call")
            .task {
                for await event in client.events {
                    switch event {
                    case let .peerJoined(peer):
                        print("\(peer.id) joined")
                    case let .peerLeft(peer):
                        print("\(peer.id) left")
                    case .disconnected:
                        print("Left the room")
                    default:
                        break
                    }
                }
            }
        // docs:end events
    }
}

// docs:start audio-only
struct RoomTypeView: View {
    let client: FishjamClient
    @State private var cameraAllowed = true

    var body: some View {
        Text(cameraAllowed ? "Video call" : "Audio-only call")
            .task {
                for await event in client.events {
                    if case let .authSuccess(audioOnly) = event {
                        cameraAllowed = !audioOnly
                    }
                }
            }
    }
}
// docs:end audio-only

func leave(client: FishjamClient) {
    // docs:start leave-room
    client.leaveRoom()
    // docs:end leave-room
}

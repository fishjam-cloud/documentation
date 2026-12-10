import FishjamClient
import SwiftUI

func startDevices(client: FishjamClient) async {
    // docs:start initialize-devices
    let result = await client.initializeDevices()

    switch result.status {
    case .initialized:
        print("Devices are on")
    case .alreadyInitialized:
        print("initializeDevices already ran on this client")
    case .initializedWithErrors, .failed:
        if result.errors?.video == .notAllowed {
            print("Camera access was denied")
        }
        if result.errors?.audio == .notAllowed {
            print("Microphone access was denied")
        }
    }
    // docs:end initialize-devices
}

func startMicrophoneOnly(client: FishjamClient) async {
    // docs:start initialize-audio-only
    let result = await client.initializeDevices(enableVideo: false)
    // docs:end initialize-audio-only
    _ = result
}

// docs:start join-after-devices
struct JoinButton: View {
    @ObservedObject var client: FishjamClient
    let peerToken: String

    var body: some View {
        Button("Join") {
            Task {
                _ = await client.initializeDevices()
                do {
                    try await client.joinRoom(peerToken: peerToken)
                } catch {
                    print("Couldn't join the room: \(error.localizedDescription)")
                }
            }
        }
    }
}
// docs:end join-after-devices

import FishjamClient
import SwiftUI

func sandboxTokens() async throws {
    // docs:start sandbox-tokens
    let sandbox = SandboxApi(sandboxApiUrl: "your-sandbox-api-url")

    let livestream = try await sandbox.getSandboxLivestream(roomName: "my-livestream")
    let streamerToken = livestream.streamerToken

    let viewerToken = try await sandbox.getSandboxViewerToken(roomName: "my-livestream")
    // docs:end sandbox-tokens
    _ = (streamerToken, viewerToken)
}

// docs:start stream
@MainActor
func goLive(
    client: FishjamClient,
    streamer: LivestreamStreamer,
    token: String
) async {
    do {
        _ = await client.requestCameraPermission()
        _ = await client.requestMicrophonePermission()
        let camera = try await client.startCamera()
        let microphone = try await client.startMicrophone()
        try await streamer.connect(video: camera, audio: microphone, token: token)
    } catch {
        print("Couldn't start the livestream: \(error)")
    }
}
// docs:end stream

@MainActor
func makeStreamer() -> LivestreamStreamer {
    // docs:start streamer
    let client = FishjamClient(fishjamId: "your-fishjam-id")
    let streamer = LivestreamStreamer(client: client)
    // docs:end streamer
    return streamer
}

// docs:start watch
struct LivestreamPlayer: View {
    @StateObject private var viewer = LivestreamViewer(fishjamId: "your-fishjam-id")
    let viewerToken: String

    var body: some View {
        Group {
            if let video = viewer.videoTrack {
                VideoView(track: video, objectFit: .contain)
            } else if viewer.error != nil {
                Text("The stream isn't available")
            } else {
                ProgressView()
            }
        }
        .task {
            try? await viewer.connect(.token(viewerToken))
        }
        .onDisappear {
            viewer.disconnect()
        }
    }
}
// docs:end watch

@MainActor
// docs:start public
func watchPublic(viewer: LivestreamViewer) async throws {
    try await viewer.connect(.streamId("your-room-id"))
}
// docs:end public

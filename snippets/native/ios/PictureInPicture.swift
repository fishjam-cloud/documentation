import FishjamClient
import SwiftUI

// docs:start pip
struct PipCallView: View {
    @ObservedObject var client: FishjamClient
    @State private var pip: PictureInPictureController?

    var body: some View {
        VStack {
            Text("Peers in the call: \(client.roomState.remotePeers.count)")
        }
        .pictureInPictureSource(pip)
        .onAppear {
            pip = PictureInPictureController(client: client)
        }
        .onDisappear {
            pip = nil
        }
    }
}
// docs:end pip

@MainActor
func pipWithOptions(client: FishjamClient) -> PictureInPictureController {
    // docs:start pip-options
    let options = PipOptions(
        startAutomatically: false,
        allowsCameraInBackground: true,
        placeholderText: "Camera off",
        tiles: [.activeSpeaker, .activeSpeakerScreenShare]
    )
    let pip = PictureInPictureController(client: client, options: options)
    // docs:end pip-options
    return pip
}

func pipManually(pip: PictureInPictureController) {
    // docs:start pip-manual
    pip.startPIP()
    // Later:
    pip.stopPIP()
    // docs:end pip-manual
}

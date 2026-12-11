import FishjamClient
import SwiftUI

func configureScreenShare(client: FishjamClient) {
    // docs:start screen-share-config
    client.screenShareConfig = ScreenShareConfig(
        appGroupId: "group.com.example.app",
        extensionBundleId: "com.example.app.ScreenBroadcastExtension"
    )
    // docs:end screen-share-config
}

// docs:start screen-share-button
struct ScreenShareButton: View {
    @ObservedObject var client: FishjamClient

    var body: some View {
        Button(client.isScreenSharing ? "Stop sharing" : "Share screen") {
            if client.isScreenSharing {
                // The user stops the broadcast in the system picker.
                presentBroadcastPicker(
                    extensionBundleId: client.screenShareConfig?.extensionBundleId
                )
                return
            }
            Task {
                do {
                    try await client.startScreenShare()
                } catch {
                    print("Screen sharing failed: \(error)")
                }
            }
        }
    }
}
// docs:end screen-share-button

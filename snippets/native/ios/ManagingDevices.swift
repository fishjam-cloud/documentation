import FishjamClient
import SwiftUI
import UIKit

// docs:start toggle
struct CallControls: View {
    @ObservedObject var client: FishjamClient

    var body: some View {
        HStack {
            Button(client.isCameraOn ? "Camera off" : "Camera on") {
                Task { try? await client.toggleCamera() }
            }
            Button(client.isMicrophoneOn ? "Mute" : "Unmute") {
                Task { try? await client.toggleMicrophone() }
            }
        }
    }
}
// docs:end toggle

func switchCamera(client: FishjamClient) async throws {
    // docs:start switch-camera
    let cameras = client.cameraDevices()
    let current = client.currentCamera
    if let next = cameras.first(where: { $0.front != current?.front }) {
        do {
            try await client.selectCamera(deviceId: next.deviceId)
        } catch {
            print("Couldn't switch the camera: \(error)")
        }
    }
    // docs:end switch-camera
}

func checkPermissions(client: FishjamClient) async {
    // docs:start permissions
    var status = client.queryCameraPermission()
    if status == .prompt {
        status = await client.requestCameraPermission()
    }
    if status == .denied {
        let settings = URL(string: UIApplication.openSettingsURLString)!
        await UIApplication.shared.open(settings)
    }
    // docs:end permissions
}

// docs:start device-errors
struct CameraErrorView: View {
    @ObservedObject var client: FishjamClient

    var body: some View {
        switch client.cameraDeviceError {
        case .notAllowed:
            Text("Allow camera access in Settings")
        case .notFound:
            Text("No camera found")
        case .unknown:
            Text("The camera couldn't start")
        case nil:
            EmptyView()
        }
    }
}
// docs:end device-errors

// docs:start audio-output
struct AudioOutputControls: View {
    @ObservedObject var client: FishjamClient

    var body: some View {
        VStack {
            Text("Playing on \(client.currentAudioOutput?.name ?? "default output")")
            Button("Choose output") {
                client.showAudioRoutePicker()
            }
            Button("Use speaker") {
                try? client.overrideAudioOutput(.speaker)
            }
        }
    }
}
// docs:end audio-output

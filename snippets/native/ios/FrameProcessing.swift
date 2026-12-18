import CoreImage
import FishjamClient
import WebRTC

// docs:start processor
final class GrayscaleFilter: NSObject, RTCVideoRenderer {
    private let output: ForwardVideoTrack
    private let context = CIContext()

    init(output: ForwardVideoTrack) {
        self.output = output
    }

    func setSize(_ size: CGSize) {}

    func renderFrame(_ frame: RTCVideoFrame?) {
        guard let frame,
              let input = (frame.buffer as? RTCCVPixelBuffer)?.pixelBuffer
        else { return }

        var result: CVPixelBuffer?
        CVPixelBufferCreate(
            kCFAllocatorDefault,
            CVPixelBufferGetWidth(input),
            CVPixelBufferGetHeight(input),
            kCVPixelFormatType_32BGRA,
            [kCVPixelBufferIOSurfacePropertiesKey: [:]] as CFDictionary,
            &result
        )
        guard let result else { return }

        let image = CIImage(cvPixelBuffer: input).applyingFilter("CIPhotoEffectMono")
        context.render(image, to: result)
        output.forwardFrame(
            buffer: result,
            timestampNs: frame.timeStampNs,
            rotation: frame.rotation.rawValue
        )
    }
}
// docs:end processor

// docs:start middleware
func grayscaleMiddleware(client: FishjamClient) -> TrackMiddleware {
    { [weak client] camera in
        guard let client else { return MiddlewareResult(track: camera) }
        let output = client.createCustomVideoTrack()
        let filter = GrayscaleFilter(output: output)
        camera.add(filter)

        return MiddlewareResult(track: output.track) {
            camera.remove(filter)
            output.stop()
        }
    }
}
// docs:end middleware

func toggleFilter(client: FishjamClient, on: Bool) async {
    // docs:start set
    do {
        let middleware = on ? grayscaleMiddleware(client: client) : nil
        try await client.setCameraTrackMiddleware(middleware)
    } catch {
        print("Couldn't change the camera filter: \(error)")
    }
    // docs:end set
}

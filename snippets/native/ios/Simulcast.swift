import FishjamClient
import SwiftUI

func makeClients() {
    // docs:start sent-qualities
    let client = FishjamClient(
        fishjamId: "your-fishjam-id",
        videoConfig: .simulcast(sentQualities: [.low, .medium])
    )
    // docs:end sent-qualities
    _ = client

    // docs:start single
    let singleClient = FishjamClient(fishjamId: "your-fishjam-id", videoConfig: .single)
    // docs:end single
    _ = singleClient
}

// docs:start received-quality
func showPeer(_ peer: PeerWithTracks, fullScreen: Bool, client: FishjamClient) {
    guard let camera = peer.cameraTrack else { return }
    let quality: Variant = fullScreen ? .high : .low
    client.setReceivedQuality(trackId: camera.trackId, variant: quality)
}
// docs:end received-quality

// docs:start current-encoding
struct QualityBadge: View {
    let track: Track

    var body: some View {
        switch track.encoding {
        case .high: Text("HD")
        case .medium: Text("SD")
        case .low: Text("Low")
        case nil: EmptyView()
        }
    }
}
// docs:end current-encoding

func limitBandwidth(client: FishjamClient, trackId: String) throws {
    // docs:start bandwidth
    try client.setTrackBandwidth(
        trackId: trackId,
        limit: .layers(lowKbps: 100, mediumKbps: 300, highKbps: 1000)
    )
    // docs:end bandwidth

    // docs:start encoding-bandwidth
    try client.setEncodingBandwidth(trackId: trackId, variant: .high, kbps: 800)
    // docs:end encoding-bandwidth
}

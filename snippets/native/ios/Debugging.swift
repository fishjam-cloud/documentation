import FishjamClient
import SwiftUI

// docs:start debug
struct DebugCallView: View {
    @StateObject private var client = FishjamClient(
        fishjamId: "your-fishjam-id",
        debug: true
    )

    var body: some View {
        Text("Call")
    }
}
// docs:end debug

func logStatistics(client: FishjamClient) async {
    // docs:start stats
    let stats = await client.getStatistics()

    for report in stats where report.type == "inbound-rtp" {
        if case .number(let bytes) = report.members["bytesReceived"] {
            print("\(report.id): \(Int(bytes)) bytes received")
        }
    }
    // docs:end stats
}

func logTrackStatistics(client: FishjamClient, trackId: String) async {
    // docs:start track-stats
    let stats = await client.getStatistics(trackId: trackId)
    // docs:end track-stats
    _ = stats
}

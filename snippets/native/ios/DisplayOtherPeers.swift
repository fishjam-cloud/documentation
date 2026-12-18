import FishjamClient
import SwiftUI

// docs:start peers-list
struct PeersView: View {
    @ObservedObject var client: FishjamClient

    var body: some View {
        ScrollView {
            if let preview = client.roomState.localPeer?.cameraTrack?.videoTrack {
                VideoView(
                    track: preview,
                    mirror: client.currentCamera?.front == true
                )
                .frame(height: 200)
            }
            ForEach(client.roomState.remotePeers, id: \.id) { peer in
                PeerTile(peer: peer, speaking: client.voiceActivity[peer.id] == true)
            }
        }
    }
}
// docs:end peers-list

// docs:start peer-tile
struct PeerTile: View {
    let peer: PeerWithTracks
    let speaking: Bool

    var body: some View {
        ZStack {
            if let camera = peer.cameraTrack,
               let video = camera.videoTrack,
               camera.metadata?.paused != true {
                VideoView(track: video, objectFit: .cover)
            } else {
                Text("Camera off")
            }
        }
        .frame(maxWidth: .infinity)
        .frame(height: 200)
        .background(Color.black)
        .border(speaking ? Color.green : Color.clear, width: 3)
    }
}
// docs:end peer-tile

struct VoiceActivityLog: View {
    let client: FishjamClient

    var body: some View {
        // docs:start voice-activity-event
        Text("Call")
            .task {
                for await event in client.events {
                    if case let .voiceActivityChanged(peerId, _, vadStatus) = event {
                        print("\(peerId) speaking: \(vadStatus == .speech)")
                    }
                }
            }
        // docs:end voice-activity-event
    }
}

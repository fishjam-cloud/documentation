package io.fishjam.example.docsnippets

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.PeerWithTracks
import io.fishjam.android.client.VideoView

// docs:start peers-list
@Composable
fun Peers(client: FishjamClient) {
    val room by client.roomState.collectAsState()
    val speaking by client.voiceActivity.collectAsState()
    val currentCamera by client.currentCamera.collectAsState()

    LazyColumn {
        room.localPeer?.cameraTrack?.videoTrack?.let { preview ->
            item {
                VideoView(
                    track = preview,
                    modifier = Modifier.fillMaxWidth().height(200.dp),
                    mirror = currentCamera?.front == true
                )
            }
        }
        items(room.remotePeers, key = { it.id }) { peer ->
            PeerTile(peer, speaking = speaking[peer.id] == true)
        }
    }
}
// docs:end peers-list

// docs:start peer-tile
@Composable
fun PeerTile(peer: PeerWithTracks, speaking: Boolean) {
    val camera = peer.cameraTrack
    val video = camera?.videoTrack

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(200.dp)
            .background(Color.Black)
            .border(3.dp, if (speaking) Color.Green else Color.Transparent),
        contentAlignment = Alignment.Center
    ) {
        if (video != null && camera.metadata?.paused != true) {
            VideoView(
                track = video,
                modifier = Modifier.fillMaxWidth()
            )
        } else {
            Text("Camera off", color = Color.White)
        }
    }
}
// docs:end peer-tile

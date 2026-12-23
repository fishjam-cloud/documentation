package io.fishjam.example.docsnippets

import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import java.util.UUID
import kotlinx.coroutines.launch

// docs:start constants
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.ObjectFit
import io.fishjam.android.client.PeerStatus
import io.fishjam.android.client.SandboxApi
import io.fishjam.android.client.VideoView

const val FISHJAM_ID = "your-fishjam-id"
const val SANDBOX_API_URL = "your-sandbox-api-url"
// docs:end constants

// docs:start content-view
@Composable
fun VideoCallScreen() {
    val context = LocalContext.current
    val client = remember { FishjamClient(context, fishjamId = FISHJAM_ID) }
    DisposableEffect(client) {
        onDispose { client.close() }
    }
    val scope = rememberCoroutineScope()
    val peerStatus by client.peerStatus.collectAsState()
    val room by client.roomState.collectAsState()

    Column(modifier = Modifier.fillMaxSize().safeDrawingPadding().padding(16.dp)) {
        StatusText(peerStatus)
        if (peerStatus == PeerStatus.Idle) {
            Button(onClick = { scope.launch { connect(client) } }) {
                Text("Join the room")
            }
        } else if (peerStatus == PeerStatus.Connected) {
            Button(onClick = { scope.launch { client.leaveRoom() } }) {
                Text("Leave the room")
            }
        }
        LazyColumn {
            room.localPeer?.cameraTrack?.videoTrack?.let { camera ->
                item {
                    VideoView(
                        track = camera,
                        modifier = Modifier.fillMaxWidth().height(240.dp),
                        mirror = true
                    )
                }
            }
            items(room.remotePeers, key = { it.id }) { peer ->
                peer.cameraTrack?.videoTrack?.let { video ->
                    VideoView(
                        track = video,
                        modifier = Modifier.fillMaxWidth().height(240.dp),
                        objectFit = ObjectFit.Cover
                    )
                }
            }
        }
    }
}
// docs:end content-view

// docs:stub You'll fill this in in the next step.
// docs:start join
suspend fun connect(client: FishjamClient) {
    try {
        val sandbox = SandboxApi(SANDBOX_API_URL)
        val peerToken = sandbox.getSandboxPeerToken(
            roomName = "quick-start",
            peerName = UUID.randomUUID().toString()
        )
        client.initializeDevices()
        client.joinRoom(peerToken)
    } catch (e: Exception) {
        Log.e("Fishjam", "Couldn't join the room: ${e.message}")
    }
}
// docs:end join

// docs:start status-text
@Composable
fun StatusText(status: PeerStatus) {
    when (status) {
        PeerStatus.Idle -> Text("Not connected")
        PeerStatus.Connecting -> Text("Connecting…")
        PeerStatus.Connected -> Text("Connected")
        is PeerStatus.Error -> Text("Connection failed: ${status.message}")
    }
}
// docs:end status-text

// docs:start main-activity
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { VideoCallScreen() }
    }
}
// docs:end main-activity

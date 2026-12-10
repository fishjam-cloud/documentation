package io.fishjam.example.docsnippets

import android.util.Log
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import io.fishjam.client.FishjamClient
import io.fishjam.client.FishjamEvent
import io.fishjam.client.JoinRoomException
import io.fishjam.client.PeerStatus
import io.fishjam.client.SandboxApi
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

// docs:start create-client
@Composable
fun CallScreen() {
    val context = LocalContext.current
    val client = remember { FishjamClient(context, fishjamId = "your-fishjam-id") }
    DisposableEffect(client) {
        onDispose { client.close() }
    }

    ConnectionStatus(client)
}
// docs:end create-client

suspend fun sandboxPeerToken(): String {
    // docs:start sandbox-token
    val sandbox = SandboxApi("your-sandbox-api-url")
    val peerToken = sandbox.getSandboxPeerToken(roomName = "room", peerName = "user")
    // docs:end sandbox-token
    return peerToken
}

suspend fun join(client: FishjamClient, peerToken: String) {
    // docs:start join-room
    try {
        client.joinRoom(
            peerToken = peerToken,
            peerMetadata = buildJsonObject { put("name", "Alice") }
        )
    } catch (e: JoinRoomException) {
        Log.e("Fishjam", "Couldn't join the room: ${e.message}")
    }
    // docs:end join-room
}

// docs:start peer-status
@Composable
fun ConnectionStatus(client: FishjamClient) {
    val peerStatus by client.peerStatus.collectAsState()

    when (val status = peerStatus) {
        PeerStatus.Idle -> Text("Not connected")
        PeerStatus.Connecting -> Text("Connecting…")
        PeerStatus.Connected -> Text("Connected")
        is PeerStatus.Error -> Text("Connection failed: ${status.message}")
    }
}
// docs:end peer-status

@Composable
fun RoomEvents(client: FishjamClient) {
    // docs:start events
    LaunchedEffect(client) {
        client.events.collect { event ->
            when (event) {
                is FishjamEvent.PeerJoined -> Log.d("Fishjam", "${event.peer.id} joined")
                is FishjamEvent.PeerLeft -> Log.d("Fishjam", "${event.peer.id} left")
                FishjamEvent.Disconnected -> Log.d("Fishjam", "Left the room")
                else -> Unit
            }
        }
    }
    // docs:end events
}

// docs:start audio-only
@Composable
fun RoomType(client: FishjamClient) {
    var cameraAllowed by remember { mutableStateOf(true) }
    LaunchedEffect(client) {
        client.events.collect { event ->
            if (event is FishjamEvent.AuthSuccess) {
                cameraAllowed = !event.audioOnly
            }
        }
    }

    Text(if (cameraAllowed) "Video call" else "Audio-only call")
}
// docs:end audio-only

suspend fun leave(client: FishjamClient) {
    // docs:start leave-room
    client.leaveRoom()
    // docs:end leave-room
}

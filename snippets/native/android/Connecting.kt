package io.fishjam.example.docsnippets

import android.util.Log
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.platform.LocalContext
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.FishjamEvent
import io.fishjam.android.client.JoinRoomException
import io.fishjam.android.client.PeerStatus
import io.fishjam.android.client.SandboxApi
import io.fishjam.android.client.SandboxRoomType
import kotlinx.coroutines.launch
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

// docs:start join-room
suspend fun join(client: FishjamClient, peerToken: String) {
    try {
        client.joinRoom(
            peerToken = peerToken,
            peerMetadata = buildJsonObject { put("name", "Alice") }
        )
    } catch (e: JoinRoomException) {
        Log.e("Fishjam", "Couldn't join the room: ${e.message}")
    }
}
// docs:end join-room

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

suspend fun audioOnlyPeerToken(): String {
    val sandbox = SandboxApi("your-sandbox-api-url")
    // docs:start audio-only
    val peerToken = sandbox.getSandboxPeerToken(
        roomName = "room",
        peerName = "user",
        roomType = SandboxRoomType.AudioOnly
    )
    // docs:end audio-only
    return peerToken
}

@Composable
fun LeaveButton(client: FishjamClient) {
    // docs:start leave-room
    val scope = rememberCoroutineScope()

    Button(onClick = { scope.launch { client.leaveRoom() } }) {
        Text("Leave the room")
    }
    // docs:end leave-room
}

package io.fishjam.example.docsnippets

import android.content.Context
import android.util.Log
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import io.fishjam.android.client.ConnectViewerConfig
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.LivestreamException
import io.fishjam.android.client.LivestreamStreamer
import io.fishjam.android.client.LivestreamViewer
import io.fishjam.android.client.ObjectFit
import io.fishjam.android.client.SandboxApi
import io.fishjam.android.client.VideoView
import kotlinx.coroutines.CancellationException

suspend fun sandboxTokens() {
    // docs:start sandbox-tokens
    val sandbox = SandboxApi(sandboxApiUrl = "your-sandbox-api-url")

    val livestream = sandbox.getSandboxLivestream(roomName = "my-livestream")
    val streamerToken = livestream.streamerToken

    val viewerToken = sandbox.getSandboxViewerToken(roomName = "my-livestream")
    // docs:end sandbox-tokens
    Log.d("Fishjam", streamerToken + viewerToken)
}

// docs:start stream
suspend fun goLive(
    client: FishjamClient,
    streamer: LivestreamStreamer,
    token: String
) {
    try {
        client.requestCameraPermission()
        client.requestMicrophonePermission()
        val camera = client.startCamera()
        val microphone = client.startMicrophone()
        streamer.connect(video = camera, audio = microphone, token = token)
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.e("Fishjam", "Couldn't start the livestream", e)
    }
}
// docs:end stream

fun makeStreamer(context: Context): LivestreamStreamer {
    // docs:start streamer
    val client = FishjamClient(context, fishjamId = "your-fishjam-id")
    val streamer = LivestreamStreamer(client)
    // Call streamer.close() and client.close() when you're done with them.
    // docs:end streamer
    return streamer
}

// docs:start watch
@Composable
fun LivestreamPlayer(viewerToken: String) {
    val context = LocalContext.current
    val viewer = remember {
        LivestreamViewer(context, fishjamId = "your-fishjam-id")
    }
    DisposableEffect(viewer) {
        onDispose { viewer.close() }
    }
    LaunchedEffect(viewerToken) {
        try {
            viewer.connect(ConnectViewerConfig.Token(viewerToken))
        } catch (e: LivestreamException) {
            Log.e("Fishjam", "Couldn't play the livestream: ${e.error}")
        }
    }

    val video by viewer.videoTrack.collectAsState()
    val error by viewer.error.collectAsState()
    val track = video
    when {
        track != null -> VideoView(track = track, objectFit = ObjectFit.Contain)
        error != null -> Text("The stream isn't available")
        else -> CircularProgressIndicator()
    }
}
// docs:end watch

// docs:start public
suspend fun watchPublic(viewer: LivestreamViewer) {
    viewer.connect(ConnectViewerConfig.StreamId("your-room-id"))
}
// docs:end public

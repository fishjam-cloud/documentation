package io.fishjam.example.docsnippets

import android.util.Log
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.RtcStatMember

// docs:start debug
@Composable
fun DebugCallScreen() {
    val context = LocalContext.current
    val client = remember {
        FishjamClient(context, fishjamId = "your-fishjam-id", debug = true)
    }
    DisposableEffect(client) {
        onDispose { client.close() }
    }

    Text("Call")
}
// docs:end debug

// docs:start stats
suspend fun logStatistics(client: FishjamClient) {
    val stats = client.getStatistics()

    stats.filter { it.type == "inbound-rtp" }.forEach { report ->
        val bytes = report.members["bytesReceived"] as? RtcStatMember.Number
        if (bytes != null) {
            Log.d("Fishjam", "${report.id}: ${bytes.value.toLong()} bytes received")
        }
    }
}
// docs:end stats

suspend fun logTrackStatistics(client: FishjamClient, trackId: String) {
    // docs:start track-stats
    val stats = client.getStatistics(trackId = trackId)
    // docs:end track-stats
    Log.d("Fishjam", stats.size.toString())
}

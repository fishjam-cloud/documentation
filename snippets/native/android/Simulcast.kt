package io.fishjam.example.docsnippets

import android.content.Context
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import io.fishjam.android.client.BandwidthLimit
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.PeerWithTracks
import io.fishjam.android.client.Track
import io.fishjam.android.client.Variant
import io.fishjam.android.client.VideoConfig

fun makeClients(context: Context) {
    // docs:start sent-qualities
    val client = FishjamClient(
        context,
        fishjamId = "your-fishjam-id",
        videoConfig = VideoConfig.Simulcast(listOf(Variant.Low, Variant.Medium))
    )
    // docs:end sent-qualities
    client.close()

    // docs:start single
    val singleClient = FishjamClient(
        context,
        fishjamId = "your-fishjam-id",
        videoConfig = VideoConfig.Single
    )
    // docs:end single
    singleClient.close()
}

// docs:start received-quality
fun showPeer(peer: PeerWithTracks, fullScreen: Boolean, client: FishjamClient) {
    val camera = peer.cameraTrack ?: return
    val quality = if (fullScreen) Variant.High else Variant.Low
    client.setReceivedQuality(camera.trackId, quality)
}
// docs:end received-quality

// docs:start current-encoding
@Composable
fun QualityBadge(track: Track) {
    when (track.encoding) {
        Variant.High -> Text("HD")
        Variant.Medium -> Text("SD")
        Variant.Low -> Text("Low")
        null -> Unit
    }
}
// docs:end current-encoding

fun limitBandwidth(client: FishjamClient, trackId: String) {
    // docs:start bandwidth
    client.setTrackBandwidth(
        trackId,
        BandwidthLimit.Layers(lowKbps = 100, mediumKbps = 300, highKbps = 1000)
    )
    // docs:end bandwidth

    // docs:start encoding-bandwidth
    client.setEncodingBandwidth(trackId, Variant.High, kbps = 800)
    // docs:end encoding-bandwidth
}

package io.fishjam.example.docsnippets

import android.content.Context
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import io.fishjam.client.BandwidthLimit
import io.fishjam.client.FishjamClient
import io.fishjam.client.PeerWithTracks
import io.fishjam.client.Track
import io.fishjam.client.Variant
import io.fishjam.client.VideoConfig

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
    client.setEncodingBandwidth(trackId, Variant.High, kbps = 800)
    // docs:end bandwidth
}

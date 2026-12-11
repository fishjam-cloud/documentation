package io.fishjam.example.docsnippets

import android.hardware.HardwareBuffer
import android.util.Log
import io.fishjam.client.FishjamClient
import io.fishjam.client.ForwardVideoTrack
import io.fishjam.client.MiddlewareResult
import io.fishjam.client.TrackMiddleware
import kotlinx.coroutines.CancellationException
import org.webrtc.VideoFrame
import org.webrtc.VideoSink

// docs:start processor
class CameraFilter(private val output: ForwardVideoTrack) : VideoSink {
    override fun onFrame(frame: VideoFrame) {
        val filtered = applyFilter(frame) ?: return
        output.forwardFrame(
            filtered,
            timestampNs = frame.timestampNs,
            rotation = frame.rotation
        )
        filtered.close()
    }
}

// Your image processing: read the frame and return a new HardwareBuffer.
@Suppress("UNUSED_PARAMETER")
fun applyFilter(frame: VideoFrame): HardwareBuffer? = null
// docs:end processor

// docs:start middleware
fun filterMiddleware(client: FishjamClient): TrackMiddleware = { camera ->
    val output = client.createCustomVideoTrack()
    val filter = CameraFilter(output)
    camera.addSink(filter)

    MiddlewareResult(output.track) {
        camera.removeSink(filter)
        output.stop()
    }
}
// docs:end middleware

suspend fun toggleFilter(client: FishjamClient, on: Boolean) {
    // docs:start set
    try {
        val middleware = if (on) filterMiddleware(client) else null
        client.setCameraTrackMiddleware(middleware)
    } catch (e: CancellationException) {
        throw e
    } catch (e: Exception) {
        Log.w("Fishjam", "Couldn't change the camera filter", e)
    }
    // docs:end set
}

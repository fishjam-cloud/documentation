package io.fishjam.example.docsnippets

import android.hardware.HardwareBuffer
import android.os.Build
import androidx.annotation.RequiresApi
import io.fishjam.android.client.CustomAudioTrack
import io.fishjam.android.client.CustomVideoBufferPool
import io.fishjam.android.client.FishjamClient
import io.fishjam.android.client.ForwardVideoTrack
import io.fishjam.android.client.PooledVideoTrack
import kotlin.math.PI
import kotlin.math.sin

// docs:start audio
suspend fun publishTone(client: FishjamClient): CustomAudioTrack {
    val tone = client.createCustomAudioTrack(sampleRateHz = 48_000, channelCount = 1)
    client.setCustomSource("tone", tone.track)

    // One second of a 440 Hz sine wave.
    val samples = FloatArray(48_000) { index ->
        (0.3 * sin(2 * PI * 440 * index / 48_000)).toFloat()
    }
    tone.pushAudioSamples(samples)
    return tone
}
// docs:end audio

// docs:start forward
suspend fun publishFrames(client: FishjamClient): ForwardVideoTrack {
    val video = client.createCustomVideoTrack()
    client.setCustomSource("player", video.track)
    return video
}

// Call this for every frame your source produces.
fun send(frame: HardwareBuffer, video: ForwardVideoTrack) {
    video.forwardFrame(frame)
}
// docs:end forward

// docs:start pool
@RequiresApi(Build.VERSION_CODES.O)
suspend fun publishDrawing(
    client: FishjamClient
): Pair<CustomVideoBufferPool, PooledVideoTrack> {
    val pool = client.createCustomVideoBufferPool(
        width = 1280,
        height = 720,
        poolSize = 3
    )
    val video = client.createCustomVideoTrack(pool)
    client.setCustomSource("whiteboard", video.track)
    return pool to video
}

fun drawFrame(number: Int, pool: CustomVideoBufferPool, video: PooledVideoTrack) {
    val index = number % pool.buffers.size
    draw(into = pool.buffers[index].buffer)
    video.pushFrame(bufferIndex = index, timestampNs = System.nanoTime())
}
// docs:end pool

@Suppress("UNUSED_PARAMETER")
fun draw(into: HardwareBuffer) {}

// docs:start stop
suspend fun stopDrawing(
    client: FishjamClient,
    pool: CustomVideoBufferPool,
    video: PooledVideoTrack
) {
    client.setCustomSource("whiteboard", null)
    video.stop()
    pool.dispose()
}
// docs:end stop

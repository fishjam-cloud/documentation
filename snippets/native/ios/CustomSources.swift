import CoreVideo
import FishjamClient
import Foundation

// docs:start audio
func publishTone(client: FishjamClient) async throws -> CustomAudioTrack {
    let tone = try client.createCustomAudioTrack(
        sampleRateHz: 48000,
        channelCount: 1
    )
    try await client.setCustomSource(sourceId: "tone", track: tone.track)

    // One second of a 440 Hz sine wave.
    let samples = (0..<48000).map { index in
        Float(0.3 * sin(2 * Double.pi * 440 * Double(index) / 48000))
    }
    tone.pushAudioSamples(samples)
    return tone
}
// docs:end audio

// docs:start forward
func publishFrames(client: FishjamClient) async throws -> ForwardVideoTrack {
    let video = client.createCustomVideoTrack()
    try await client.setCustomSource(sourceId: "player", track: video.track)
    return video
}

// Call this for every frame your source produces.
func send(_ frame: CVPixelBuffer, on video: ForwardVideoTrack) {
    video.forwardFrame(buffer: frame)
}
// docs:end forward

// docs:start pool
func publishDrawing(
    client: FishjamClient
) async throws -> (CustomVideoBufferPool, PooledVideoTrack) {
    let pool = try client.createCustomVideoBufferPool(
        width: 1280,
        height: 720,
        poolSize: 3
    )
    let video = try client.createCustomVideoTrack(pool: pool)
    try await client.setCustomSource(sourceId: "whiteboard", track: video.track)
    return (pool, video)
}

func drawFrame(number: Int, pool: CustomVideoBufferPool, video: PooledVideoTrack) {
    let slot = pool.buffers[number % pool.buffers.count]
    draw(into: slot.buffer)
    video.pushFrame(
        bufferIndex: slot.index,
        timestampNs: Int64(DispatchTime.now().uptimeNanoseconds)
    )
}
// docs:end pool

func draw(into buffer: CVPixelBuffer) {}

// docs:start stop
func stopDrawing(
    client: FishjamClient,
    pool: CustomVideoBufferPool,
    video: PooledVideoTrack
) async throws {
    try await client.setCustomSource(sourceId: "whiteboard", track: nil)
    video.stop()
    try pool.dispose()
}
// docs:end stop

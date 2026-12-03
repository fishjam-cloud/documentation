# Function: packFrameCropParams()

> **packFrameCropParams**(`crop`): `ArrayBuffer`

Defined in: [packages/react-native-custom-video-source/src/webgpu/cropUtilities.ts:56](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/webgpu/cropUtilities.ts#L56)

Packs a [FrameCrop](../interfaces/FrameCrop.md) into the [FrameCropParams](../variables/FrameCropParams.md) uniform byte layout.
Worklet-safe; upload the result with `device.queue.writeBuffer(buffer, 0, bytes)`.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `crop` | [`FrameCrop`](../interfaces/FrameCrop.md) |

## Returns

`ArrayBuffer`

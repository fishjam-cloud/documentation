# Function: useCameraWebGpuDeviceWithOverride()

> **useCameraWebGpuDeviceWithOverride**(`override`): [`UseCameraWebGpuDeviceResult`](../interfaces/UseCameraWebGpuDeviceResult.md)

Defined in: [packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts:97](https://github.com/fishjam-cloud/web-client-sdk/blob/96c6fdba8ef596c5a2950583b5581264f69626b0/packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts#L97)

Device resolution for the source hook: the user-provided override (validated) when present,
otherwise the shared device. Always called, so hook order stays stable either way.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `override` | `undefined` \| `GPUDevice` |

## Returns

[`UseCameraWebGpuDeviceResult`](../interfaces/UseCameraWebGpuDeviceResult.md)

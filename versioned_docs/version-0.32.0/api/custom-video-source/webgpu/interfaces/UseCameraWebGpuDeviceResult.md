# Interface: UseCameraWebGpuDeviceResult

Defined in: [packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts:49](https://github.com/fishjam-cloud/web-client-sdk/blob/96c6fdba8ef596c5a2950583b5581264f69626b0/packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts#L49)

Result of [useCameraWebGpuDevice](../functions/useCameraWebGpuDevice.md).

## Properties

### device

> **device**: `null` \| `GPUDevice`

Defined in: [packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts:51](https://github.com/fishjam-cloud/web-client-sdk/blob/96c6fdba8ef596c5a2950583b5581264f69626b0/packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts#L51)

The shared GPUDevice; `null` until acquisition resolves.

***

### error

> **error**: `null` \| `Error`

Defined in: [packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts:53](https://github.com/fishjam-cloud/web-client-sdk/blob/96c6fdba8ef596c5a2950583b5581264f69626b0/packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts#L53)

Acquisition failure (no adapter, missing platform features), if any.

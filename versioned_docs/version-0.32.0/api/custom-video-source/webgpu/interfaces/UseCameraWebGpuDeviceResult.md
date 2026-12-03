# Interface: UseCameraWebGpuDeviceResult

Defined in: [packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts:49](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts#L49)

Result of [useCameraWebGpuDevice](../functions/useCameraWebGpuDevice.md).

## Properties

### device

> **device**: `null` \| `GPUDevice`

Defined in: [packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts:51](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts#L51)

The shared GPUDevice; `null` until acquisition resolves.

***

### error

> **error**: `null` \| `Error`

Defined in: [packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts:53](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/webgpu/useCameraWebGpuDevice.ts#L53)

Acquisition failure (no adapter, missing platform features), if any.

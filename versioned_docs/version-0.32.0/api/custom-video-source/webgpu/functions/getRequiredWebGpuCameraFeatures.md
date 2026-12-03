# Function: getRequiredWebGpuCameraFeatures()

> **getRequiredWebGpuCameraFeatures**(): `GPUFeatureName`[]

Defined in: [packages/react-native-custom-video-source/src/webgpu/requiredFeatures.ts:20](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/webgpu/requiredFeatures.ts#L20)

The GPU features a device must have to import camera frames and Fishjam output surfaces on this
platform. [useCameraWebGpuDevice](useCameraWebGpuDevice.md) requests them for you; pass them yourself as
`requiredFeatures` in `GPUDeviceDescriptor` when you bring your own device.

## Returns

`GPUFeatureName`[]

# Function: getOutputSurfaceFormat()

> **getOutputSurfaceFormat**(): `GPUTextureFormat`

Defined in: [packages/react-native-custom-video-source/src/webgpu/requiredFeatures.ts:51](https://github.com/fishjam-cloud/web-client-sdk/blob/96c6fdba8ef596c5a2950583b5581264f69626b0/packages/react-native-custom-video-source/src/webgpu/requiredFeatures.ts#L51)

The pixel format of Fishjam output surfaces on this platform: `'rgba8unorm'` on Android
(AHardwareBuffer), `'bgra8unorm'` on iOS (IOSurface). Use it as the render-target format of any
pipeline that draws into the output texture — a mismatched format renders wrong or black.

## Returns

`GPUTextureFormat`

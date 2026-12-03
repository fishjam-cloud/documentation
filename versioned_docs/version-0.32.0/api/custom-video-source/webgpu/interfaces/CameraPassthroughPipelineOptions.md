# Interface: CameraPassthroughPipelineOptions

Defined in: [packages/react-native-custom-video-source/src/webgpu/cameraPassthroughPipeline.ts:65](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/webgpu/cameraPassthroughPipeline.ts#L65)

Options for [createCameraPassthroughPipeline](../functions/createCameraPassthroughPipeline.md).

## Properties

### mirror?

> `optional` **mirror**: `boolean`

Defined in: [packages/react-native-custom-video-source/src/webgpu/cameraPassthroughPipeline.ts:69](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/webgpu/cameraPassthroughPipeline.ts#L69)

Mirror the camera horizontally (the usual selfie self-view convention). Defaults to `false`.

***

### outputFormat?

> `optional` **outputFormat**: `GPUTextureFormat`

Defined in: [packages/react-native-custom-video-source/src/webgpu/cameraPassthroughPipeline.ts:67](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/webgpu/cameraPassthroughPipeline.ts#L67)

Render-target format. Defaults to [getOutputSurfaceFormat](../functions/getOutputSurfaceFormat.md) (the Fishjam output surface).

# Interface: ManagedPooledTrack

Defined in: [packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts:26](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts#L26)

State of a pooled custom video track managed by [useManagedPooledTrack](../functions/useManagedPooledTrack.md).
While the pool and track are being created (or after an error) all fields are `null`.

## Properties

### bufferDescriptors

> **bufferDescriptors**: `null` \| [`WorkletBufferDescriptor`](WorkletBufferDescriptor.md)[]

Defined in: [packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts:30](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts#L30)

Plain per-surface descriptors (the pool object itself is not worklet-serializable).

***

### error

> **error**: `null` \| `Error`

Defined in: [packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts:31](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts#L31)

***

### stream

> **stream**: `null` \| `MediaStream`

Defined in: [packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts:28](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts#L28)

***

### track

> **track**: `null` \| `PooledTrack`

Defined in: [packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts:27](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/internal/useManagedPooledTrack.ts#L27)

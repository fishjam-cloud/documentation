# Interface: FishjamProviderProps

Defined in: [react-client/src/FishjamProvider.tsx:27](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L27)

## Extends

- `PropsWithChildren`

## Properties

### audioConfig?

> `optional` **audioConfig**: [`StreamConfig`](../type-aliases/StreamConfig.md)

Defined in: [react-client/src/FishjamProvider.tsx:56](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L56)

Configure whether to use audio simulcast and which quality layers to send if so.

***

### bandwidthLimits?

> `optional` **bandwidthLimits**: [`BandwidthLimitsInput`](../type-aliases/BandwidthLimitsInput.md)

Defined in: [react-client/src/FishjamProvider.tsx:48](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L48)

Adjust max bandwidth limit (in kbps) for a single stream and each simulcast layer.
Missing values default to `MAX_BANDWIDTH_LIMITS`; values above the cap are clamped to it.

***

### constraints?

> `optional` **constraints**: `Pick`\<`MediaStreamConstraints`, `"audio"` \| `"video"`\>

Defined in: [react-client/src/FishjamProvider.tsx:38](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L38)

Set preferred constraints.

#### Param

The media stream constraints as defined by the Web API.

#### See

[MediaStreamConstraints](https://udn.realityripple.com/docs/Web/API/MediaStreamConstraints)

***

### debug?

> `optional` **debug**: `boolean`

Defined in: [react-client/src/FishjamProvider.tsx:64](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L64)

Enables Fishjam SDK's debug logs in the console.

***

### fishjamClient?

> `optional` **fishjamClient**: `FishjamClient`\<`GenericMetadata`, `GenericMetadata`\>

Defined in: [react-client/src/FishjamProvider.tsx:68](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L68)

Allows to provide your own FishjamClient instance from ts-client.

***

### fishjamId

> **fishjamId**: `string`

Defined in: [react-client/src/FishjamProvider.tsx:60](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L60)

You can get you Fishjam ID at https://fishjam.io/app

***

### persistLastDevice?

> `optional` **persistLastDevice**: `boolean` \| [`PersistLastDeviceHandlers`](../type-aliases/PersistLastDeviceHandlers.md)

Defined in: [react-client/src/FishjamProvider.tsx:43](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L43)

Decide if you want Fishjam SDK to persist last used device in the local storage.
You can also provide your getter and setter by using the [PersistLastDeviceHandlers](../type-aliases/PersistLastDeviceHandlers.md) interface.

***

### reconnect?

> `optional` **reconnect**: `boolean` \| [`ReconnectConfig`](../type-aliases/ReconnectConfig.md)

Defined in: [react-client/src/FishjamProvider.tsx:32](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L32)

Use [ReconnectConfig](../type-aliases/ReconnectConfig.md) to adjust reconnection policy to your needs or set false it.
Set to true by default.

***

### videoConfig?

> `optional` **videoConfig**: [`StreamConfig`](../type-aliases/StreamConfig.md)

Defined in: [react-client/src/FishjamProvider.tsx:52](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-client/src/FishjamProvider.tsx#L52)

Configure whether to use video simulcast and which quality layers to send if so.

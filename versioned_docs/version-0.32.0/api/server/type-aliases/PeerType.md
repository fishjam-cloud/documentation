# Type Alias: PeerType

> **PeerType** = `OpenApiPeerType` \| `"unspecified"`

Defined in: [js-server-sdk/src/types.ts:52](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/types.ts#L52)

Peer type as emitted by [FishjamWSNotifier](../classes/FishjamWSNotifier.md). Matches the REST API's `PeerType`,
with the addition of `'unspecified'` for messages whose peer type is not set on the wire.

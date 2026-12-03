# Type Alias: TrackType

> **TrackType** = `OpenApiTrackType` \| `"unspecified"`

Defined in: [js-server-sdk/src/types.ts:58](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/types.ts#L58)

Track type as emitted by [FishjamWSNotifier](../classes/FishjamWSNotifier.md). Matches the REST API's `TrackType`,
with the addition of `'unspecified'` for messages whose track type is not set on the wire.

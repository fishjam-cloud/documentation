# Function: useManagedForwardTrack()

> **useManagedForwardTrack**(`enabled`): [`ManagedForwardTrack`](../interfaces/ManagedForwardTrack.md)

Defined in: [packages/react-native-custom-video-source/src/internal/useManagedForwardTrack.ts:29](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/react-native-custom-video-source/src/internal/useManagedForwardTrack.ts#L29)

Owns the async lifecycle of a forwarding custom video track: creates it while `enabled`,
exposes the handle + stream once ready, and stops the tracks on disable/unmount (also when
creation resolves after the owner already unmounted).

## Parameters

| Parameter | Type |
| ------ | ------ |
| `enabled` | `boolean` |

## Returns

[`ManagedForwardTrack`](../interfaces/ManagedForwardTrack.md)

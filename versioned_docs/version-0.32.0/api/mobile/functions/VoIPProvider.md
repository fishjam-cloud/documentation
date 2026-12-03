# Function: VoIPProvider()

> **VoIPProvider**(`__namedParameters`): `Element`

Defined in: [mobile-client/src/voip/VoIPProvider.tsx:41](https://github.com/fishjam-cloud/web-client-sdk/blob/96c6fdba8ef596c5a2950583b5581264f69626b0/packages/mobile-client/src/voip/VoIPProvider.tsx#L41)

Tracks the current VoIP call state, driven by the native CallKit / Core-Telecom
events from [useVoIPEvents](../variables/useVoIPEvents.md), and exposes it through [useVoIP](useVoIP.md).

Joining rooms, peer tokens and media are the consumer's — react to `callStatus` and
report back with `reportConnected` / `reportConnectFailed`.

## Parameters

| Parameter | Type |
| ------ | ------ |
| `__namedParameters` | [`VoIPProviderProps`](../type-aliases/VoIPProviderProps.md) |

## Returns

`Element`

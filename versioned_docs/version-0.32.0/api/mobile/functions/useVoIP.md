# Function: useVoIP()

> **useVoIP**(): [`VoIPContextValue`](../type-aliases/VoIPContextValue.md)

Defined in: [mobile-client/src/voip/VoIPContext.ts:104](https://github.com/fishjam-cloud/web-client-sdk/blob/ef6265f70d0d45f2a3dca19e7467afbd4d089e1c/packages/mobile-client/src/voip/VoIPContext.ts#L104)

Returns the current [VoIPContextValue](../type-aliases/VoIPContextValue.md).

Must be used inside a `VoIPProvider`. Without it the VoIP call machine is not
mounted and this hook throws.

## Returns

[`VoIPContextValue`](../type-aliases/VoIPContextValue.md)

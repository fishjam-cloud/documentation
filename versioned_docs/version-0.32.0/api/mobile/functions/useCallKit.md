# Function: useCallKit()

> **useCallKit**(): `object`

Defined in: [mobile-client/src/overrides/hooks.ts:134](https://github.com/fishjam-cloud/web-client-sdk/blob/96c6fdba8ef596c5a2950583b5581264f69626b0/packages/mobile-client/src/overrides/hooks.ts#L134)

## Returns

`object`

### endCallKitSession()

> **endCallKitSession**: (`reason?`) => `Promise`\<`void`\>

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `reason?` | [`CallEndedReason`](../type-aliases/CallEndedReason.md) |

#### Returns

`Promise`\<`void`\>

### getCallKitSessionStatus()

> **getCallKitSessionStatus**: () => `Promise`\<`boolean`\>

#### Returns

`Promise`\<`boolean`\>

### isHeld()

> **isHeld**: () => `boolean`

#### Returns

`boolean`

### setCallHeld()

> **setCallHeld**: (`onHold`) => `Promise`\<`void`\>

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `onHold` | `boolean` |

#### Returns

`Promise`\<`void`\>

### startCallKitSession()

> **startCallKitSession**: (`config`) => `Promise`\<`void`\>

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `config` | [`CallKitConfig`](../type-aliases/CallKitConfig.md) |

#### Returns

`Promise`\<`void`\>

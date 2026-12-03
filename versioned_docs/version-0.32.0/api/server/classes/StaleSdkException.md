# Class: StaleSdkException

Defined in: [js-server-sdk/src/exceptions/index.ts:7](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/exceptions/index.ts#L7)

## Extends

- `Error`

## Constructors

### Constructor

> **new StaleSdkException**(`status`): `StaleSdkException`

Defined in: [js-server-sdk/src/exceptions/index.ts:10](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/exceptions/index.ts#L10)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `status` | `number` |

#### Returns

`StaleSdkException`

#### Overrides

`Error.constructor`

## Properties

### status

> **status**: `number`

Defined in: [js-server-sdk/src/exceptions/index.ts:9](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/exceptions/index.ts#L9)

Raw wire value received from the server.

# Class: FishjamBaseException

Defined in: [js-server-sdk/src/exceptions/index.ts:24](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/exceptions/index.ts#L24)

## Extends

- `Error`

## Extended by

- [`BadRequestException`](BadRequestException.md)
- [`UnauthorizedException`](UnauthorizedException.md)
- [`ForbiddenException`](ForbiddenException.md)
- [`RoomNotFoundException`](RoomNotFoundException.md)
- [`FishjamNotFoundException`](FishjamNotFoundException.md)
- [`InvalidFishjamCredentialsException`](InvalidFishjamCredentialsException.md)
- [`PeerNotFoundException`](PeerNotFoundException.md)
- [`RecordingNotFoundException`](RecordingNotFoundException.md)
- [`CompositionNotFoundException`](CompositionNotFoundException.md)
- [`InputNotFoundException`](InputNotFoundException.md)
- [`OutputNotFoundException`](OutputNotFoundException.md)
- [`RendererNotFoundException`](RendererNotFoundException.md)
- [`ServiceUnavailableException`](ServiceUnavailableException.md)
- [`QuotaExceededException`](QuotaExceededException.md)
- [`UnknownException`](UnknownException.md)

## Constructors

### Constructor

> **new FishjamBaseException**(`info`): `FishjamBaseException`

Defined in: [js-server-sdk/src/exceptions/index.ts:27](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/exceptions/index.ts#L27)

#### Parameters

| Parameter | Type |
| ------ | ------ |
| `info` | [`FishjamExceptionInfo`](../interfaces/FishjamExceptionInfo.md) |

#### Returns

`FishjamBaseException`

#### Overrides

`Error.constructor`

## Properties

### details?

> `optional` **details**: `string`

Defined in: [js-server-sdk/src/exceptions/index.ts:26](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/exceptions/index.ts#L26)

***

### statusCode

> **statusCode**: `number`

Defined in: [js-server-sdk/src/exceptions/index.ts:25](https://github.com/fishjam-cloud/js-server-sdk/blob/780f0504f2a9b1b3aa2ead480d3b48079fca4bca/packages/js-server-sdk/src/exceptions/index.ts#L25)

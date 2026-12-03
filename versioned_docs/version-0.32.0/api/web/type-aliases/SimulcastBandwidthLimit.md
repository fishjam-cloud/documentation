# Type Alias: SimulcastBandwidthLimit

> **SimulcastBandwidthLimit** = `Map`\<[`Variant`](../enumerations/Variant.md), `BandwidthLimit`\>

Defined in: ts-client/dist/index.d.mts:258

Type describing bandwidth limit for simulcast track.
It is a mapping (encoding => BandwidthLimit).
If encoding isn't present in this mapping, the cap from `MAX_BANDWIDTH_LIMITS.simulcast` is used for it.

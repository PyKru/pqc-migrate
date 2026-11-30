# Passive observation model

Normalized type: `NormalizedPassiveEvent` in `discovery/collectors/passive-network/types.ts`.

Critical flag: `cryptographicEvidence`.

- `true` only when telemetry includes TLS version and/or cipher (or explicit enriched TLS metadata).
- Flow-only events remain inventory **context**, never TLS assets.

Field provenance distinguishes `negotiated` vs `client-hello` vs `advertised` vs `unknown`.

Discovery mapping uses observation kind `PARSED_FROM_TELEMETRY` (additive enum; does not change existing kinds’ meaning).

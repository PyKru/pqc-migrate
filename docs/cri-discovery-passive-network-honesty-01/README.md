# CRI-DISCOVERY-PASSIVE-NETWORK-HONESTY-01

| Field | Value |
|---|---|
| Mission | R6 subset — passive-network collector telemetry≠live/runtime honesty |
| Test | `npm run test:passive-network-honesty` |

Locks: `observationKind=PARSED_FROM_TELEMETRY` only (never `DIRECTLY_OBSERVED`); shared note `PASSIVE_TELEMETRY_ONLY_NOTE`; metadata `passiveOnly=true` / `liveCapture=false` / `runtimeUseAsserted=false`.

Does **not** enable live capture/decryption, remotes, JWKS/PKCS12 IR reopen, or claim estate completeness.

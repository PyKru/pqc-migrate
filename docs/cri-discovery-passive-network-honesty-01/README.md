# CRI-DISCOVERY-PASSIVE-NETWORK-HONESTY-01

| Field | Value |
|---|---|
| Mission | R6 subset — passive-network collector telemetry≠live/runtime honesty |
| Test | `npm run test:passive-network-honesty` |

Locks: `observationKind=PARSED_FROM_TELEMETRY` only (never `DIRECTLY_OBSERVED`); shared note `PASSIVE_TELEMETRY_ONLY_NOTE`; metadata `passiveOnly=true` / `liveCapture=false` / `runtimeUseAsserted=false`.

- **L-PASSIVE-INVENT-SOT** — `assertPassiveNetworkHonesty` fail-closed (soft-omit `{}`; emission-time assert).
- **L-PASSIVE-VOCAB-INVENT-01** — live/runtime invent paraphrases (`live capture completed` · `liveCapture:true` · `DIRECTLY_OBSERVED from wire` · …) invent+THROW; claim-local clears.
- **L-PASSIVE-VOCAB-INVENT-02** — `live capture done|finished` · `(passive) wire capture completed` invent+THROW.
- **L-PASSIVE-VOCAB-INVENT-03** — `live capture complete` · `(passive) wire capture finished` invent+THROW.
- **L-PASSIVE-VOCAB-INVENT-04** — `live capture is complete` · `(passive) wire capture is finished` invent+THROW.
- **L-PASSIVE-VOCAB-INVENT-05** — `live capture remains|got|shall be complete` · `(passive) wire capture remains|got finished`.
- **L-PASSIVE-VOCAB-INVENT-06** — `live capture stays|becomes|must be complete` · `(passive) wire capture stays|becomes finished`.
- **L-PASSIVE-VOCAB-INVENT-07** — `live capture will remain|proves|turns into|already is complete` · `(passive) wire capture will remain|proves|turns into|must be finished`.
- **L-PASSIVE-VOCAB-INVENT-08** — `live capture ends up|proves to be|will stay|is sure to be complete` · `(passive) wire capture ends up|proves to be|will stay|is sure to be finished`.
- **L-PASSIVE-VOCAB-INVENT-09** — `live capture comes out|turns out|finishes as|shall stay complete` · `(passive) wire capture comes out|turns out|finishes as|shall stay finished`.

Does **not** enable live capture/decryption, remotes, JWKS/PKCS12 IR reopen, or claim estate completeness.

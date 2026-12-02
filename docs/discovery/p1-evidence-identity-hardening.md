# P1 evidence, identity, and provenance hardening

## Changes

| Finding | Change |
|---------|--------|
| ADV-DISC-005 | `observationId` per finding; `observationIds[]` on assets; scalar **conflicts** preserved |
| ADV-DISC-006 | Dependency collector walks nested manifests (skips node_modules) |
| ADV-DISC-007 | Ordinal evidence-band calibrator (`discovery/confidence.ts`); comment/string categories force low bands; **not** a risk score or Bayesian calibration |
| ADV-DISC-004 | TLS first-class `negotiatedKeyExchange` / `certificatePublicKeyAlgorithm` / `negotiatedCipher`; probe-accepted explicitly not advertisements |

## Model

- **Asset identity** — fingerprint / pubkey / endpoint / fallback (environment-aware)
- **Observation identity** — `observationId` retained across merges
- Dedup promotes stronger observationKind but does **not** drop weaker evidence rows
- Conflicting subjects/algorithms recorded in `conflicts[]`

## Partial failures

Unchanged contract: collector failures listed; other collectors continue; inventory not claimed complete.

## Tests

`tests/unit/discovery-engine/p1-identity.test.ts`

## Remaining

- Cross-run historical store not implemented
- relatedAssetIds still not auto-linked cert↔endpoint
- Confidence remains ordinal bands (not Bayesian / not production-calibrated)
- TLS 1.3 selected named group still unavailable from Node inventory probe

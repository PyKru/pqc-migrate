# P1 evidence, identity, and provenance hardening

## Changes

| Finding | Change |
|---------|--------|
| ADV-DISC-005 | `observationId` per finding; `observationIds[]` on assets; scalar **conflicts** preserved |
| ADV-DISC-006 | Dependency collector walks nested manifests (skips node_modules) |
| ADV-DISC-007 | Confidence remains evidence-field based; comment/string categories force low confidence; not a risk score |
| ADV-DISC-004 (partial) | TLS records `negotiatedCipher`; notes clarify PK vs negotiation vs probe-accepted |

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
- Confidence calibration still coarse (not Bayesian)

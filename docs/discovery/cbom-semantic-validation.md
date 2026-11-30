# CBOM semantic validation (post-hardening)

## Claims distinguished

| Claim | Status |
|-------|--------|
| Schema-valid (project `validateCbomDocument`) | Pass on discovery exports |
| Semantically correct (PK ≠ signature) | **Pass** after ADV-DISC-001 fix + regression |
| Evidence-preserving | Partial — `pqcmigrate:*` properties carry observationKind, detectionCategory, observationIds, PK, signature |
| Independently interoperable | **Unverified** — no external CycloneDX tool run in this milestone |

## Mapping rules (enforced)

- `certificateProperties.signatureAlgorithmRef` ← `asset.signatureAlgorithm` only (omit if unknown)
- Subject public key ← `algorithm` / `pqcmigrate:publicKeyAlgorithm`
- Never copy PK into signatureAlgorithmRef
- Extensions documented with `pqcmigrate:` prefix

## Spec reference

CycloneDX 1.6 cryptographic-asset subset as implemented in `core/interop/cbom/types.ts`.
Authoritative full JSON Schema suite not wired into CI yet (ADV-DISC-008 residual).

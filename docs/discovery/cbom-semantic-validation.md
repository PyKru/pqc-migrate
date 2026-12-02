# CBOM semantic validation (post-hardening)

## Claims distinguished

| Claim | Status |
|-------|--------|
| Schema-valid (project `validateCbomDocument`) | Pass on discovery exports |
| Schema-valid (official CycloneDX 1.6 JSON Schema) | **Pass** via pinned schemas + CI (`DISC-ADV-008-SCHEMA`) |
| Semantically correct (PK ≠ signature) | **Pass** after ADV-DISC-001 fix + regression |
| Evidence-preserving | Partial — `pqcmigrate:*` properties carry observationKind, detectionCategory, observationIds, PK, signature |
| Independently interoperable | **Partial** — official schema wired; third-party CycloneDX CLI / tool round-trips still unverified (≠ BENCH-04) |

## Mapping rules (enforced)

- `certificateProperties.signatureAlgorithmRef` ← bom-ref to companion algorithm component derived from `asset.signatureAlgorithm` only (omit if unknown)
- Human-readable signature algorithm ← `pqcmigrate:certificateSignatureAlgorithm`
- Subject public key ← `algorithm` / `pqcmigrate:publicKeyAlgorithm`
- Never copy PK into signatureAlgorithmRef
- `algorithmProperties.primitive` / `cryptoFunctions` / `protocolProperties.type` mapped to CycloneDX 1.6 enums
- Extensions documented with `pqcmigrate:` prefix

## Spec reference

CycloneDX 1.6 cryptographic-asset subset as implemented in `core/interop/cbom/types.ts`.
Authoritative JSON Schema: `core/interop/cbom/schemas/` + `validateCbomAgainstOfficialSchema` / `npm run cbom:schema-validate` (CI job `cbom-schema`).

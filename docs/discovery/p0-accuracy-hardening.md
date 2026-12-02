# P0 accuracy hardening

**Baseline engine:** `1014174` · **Review docs:** `6ccdc91` · **Package:** `0.1.0`

## ADV-DISC-001 — CBOM signatureAlgorithmRef

| | |
|--|--|
| **Defect** | Exporter set `signatureAlgorithmRef` to subject public-key algorithm |
| **Root cause** | `discovery/cbom-bridge.ts` used `asset.algorithm` for signature field |
| **Fix** | Export `signatureAlgorithmRef` only from `asset.signatureAlgorithm`; publish PK via `pqcmigrate:publicKeyAlgorithm` |
| **Regression** | `tests/unit/discovery-engine/p0-accuracy.test.ts` |
| **Before** | `sigRef: "RSA"` for RSA leaf |
| **After** | `sigRef: sha256WithRSAEncryption` (or openssl spelling); PK remains separate |
| **Remaining (closed by DISC-ADV-008-SCHEMA)** | Authoritative CycloneDX 1.6 JSON Schema now pinned under `core/interop/cbom/schemas/` and enforced in CI (`npm run cbom:schema-validate`). Third-party CycloneDX CLI IV still out of scope (≠ BENCH-04) |

## ADV-DISC-002 — Certificate signature algorithm

| | |
|--|--|
| **Defect** | Certificate collector omitted signature algorithm; hard-coded digital-signature role |
| **Root cause** | Only Node public-key fields used |
| **Fix** | `extractSignatureAlgorithm` via openssl DER text; roles derived from `keyUsage` when present |
| **Regression** | Same P0 test file |
| **Before** | `signatureAlgorithm` absent |
| **After** | Independently recorded; never inferred from PK alg |
| **Remaining** | Chain/trust still out of scope; multi-PEM incomplete |

## ADV-DISC-003 — Comment matches → high priority

| | |
|--|--|
| **Defect** | Regex on full file matched comments; priority ≈ active API |
| **Root cause** | No comment/string partition; classify ignored detection strength |
| **Fix** | `partitionSourceText`; name-only vs api-shaped match modes; `detectionCategory`; classify caps COMMENT/STRING priority ≤10 |
| **Regression** | P0 source test + corpus v1 |
| **Before** | `# ECDSA P-256` → priority 65 QUANTUM_VULNERABLE |
| **After** | COMMENT_MATCH → UNKNOWN, priority ≤10 |
| **Remaining** | Not full AST; Go/Java partition limited; dead-code/reachability unsolved |

## P0 verification

- `npm run test:discovery` — 20/20 (includes P0/P1/corpus)
- `npm test` — 263/263
- Demo still synthetic; asset count may change as FPs removed (lab still ~12)

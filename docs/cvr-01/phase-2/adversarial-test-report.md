# Phase 2 Adversarial Test Report

**Status:** `PHASE_2_M6_IMPLEMENTATION_COMPLETE` (test execution recorded)  
**Suite:** `npm run test:cvr:phase2` → **57 passed / 0 failed**  
**Combined CVR unit:** `npm run test:cvr:all` → **91 passed / 0 failed**

## Ingestion (M1) — 15 cases

| # | Case | Result |
|---|---|---|
| 1 | Valid source | PASS |
| 2 | Unknown source | PASS |
| 3 | Authentication failure (disabled source) | PASS |
| 4 | Modified artifact | PASS |
| 5 | Truncated/empty artifact | PASS |
| 6 | Oversized artifact | PASS |
| 7 | Unsupported content type | PASS |
| 8 | Duplicate ingestion | PASS |
| 9 | Changed source revision | PASS |
| 10 | Source correction | PASS |
| 11 | Source retraction | PASS |
| 12 | Malformed metadata | PASS |
| 13 | Invalid reference | PASS |
| 14 | Symlink / path traversal | PASS |
| — | Unavailable artifact | PASS |

## Extraction (M2) — 8 cases — PASS

Multiple claims · missing params · contradictory params · abstract vs body · model-assisted uncertainty · unsupported/headline-only · false HUMAN_REVIEWED · cross-case substitution.

## Normalization (M3) — 11 cases — PASS

Parameter-set isolation · reduced-round · RSA ops · ECDH/ECDSA · KEM/signature · TLS vs KEX · theoretical/practical · side-channel vs math · unknown scope · conflicting sources · broadening refused.

## Assessment & scope (M4–M5) — PASS

Versioning/supersession · conflicting assessments · replication failed/succeeded · stale after retraction · expert-review transitions · exact/bounded/unknown scope · EXACT refused without parameter set · correction/retraction propagation · narrowing via new scope version.

## Persistence / pipeline (M6) — PASS

Sensational headline pipeline · deterministic synthetic demo · restart/reload + history chain · corrupt artifact detection · invalid relationships · evidence integrity after correction.

## Historical regressions (separate tracks)

| Track | Command | Result |
|---|---|---|
| Phase 1 CVR lifecycle/adversarial/residuals | `npm run test:cvr:phase1` | 34 passed |
| Evidence trust (PASS-ADV-15 / E2E-EXP-01) | `npm run test:e2e-exp-01` | 10 passed |
| P0.1 containment | `npm run test:assurance:p0-1` | 19 passed |
| Intelligence unit | `npm run test:intelligence` | 72 passed |
| Emergency CVR lab | `npm run test:cvr` | 5 passed |
| INV-CUST | `vitest …/inv-cust-inventory-custody.test.ts` | 6 passed |

Phase 1 verdict remains `PHASE_1_VERIFIED_WITH_LIMITATIONS` — not silently upgraded.

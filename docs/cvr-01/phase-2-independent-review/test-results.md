# Test Results (Independently Executed)

**Commit:** `dd24a622756b2bbdb2fb732a41215f7818e05b39`  
**Environment:** Node v22.23.4 · npm 10.9.9 · Linux 6.12.113+ x86_64 · package `0.1.0`

| Suite | Command | Passed | Failed | Skipped | Exit |
|---|---|---|---|---|---|
| Phase 2 | `npm run test:cvr:phase2` | 57 | 0 | 0 | 0 |
| Phase 1 CVR | `npm run test:cvr:phase1` | 34 | 0 | 0 | 0 |
| CVR all unit | `npm run test:cvr:all` | 91 | 0 | 0 | 0 |
| Demo | `npm run demo:cvr:phase2` | OK | — | — | 0 |
| Independent probes | `npx tsx scripts/cvr-phase2-independent-review-probes.ts` | 7 | 7 (findings) | 0 | 0 |
| E2E-EXP-01 | `npm run test:e2e-exp-01` | 10 | 0 | 0 | 0 |
| P0 | `npm run test:assurance:p0` | 7 | 0 | 0 | 0 |
| P0.1 | `npm run test:assurance:p0-1` | 19 | 0 | 0 | 0 |
| INV-CUST | `vitest tests/unit/intelligence/inv-cust-inventory-custody.test.ts` | 6 | 0 | 0 | 0 |
| Intelligence | `npm run test:intelligence` | 72 | 0 | 0 | 0 |
| E2E trust boundary | `npm run test:e2e-exposure-trust-boundary` | 1 | 0 | 0 | 0 |
| SEM / passive-network | `vitest tests/unit/discovery-engine/passive-network` | 35 | 0 | 0 | 0 |
| Emergency CVR | `npm run test:cvr` | 5 | 0 | 0 | 0 |
| CLI ingest/extract/verify | `tsx cli/pqc-migrate.ts cvr …` | OK | — | — | 0 |
| Full `npm test` | — | — | — | — | **Not verified** |

Probe failures are **security findings**, not harness crashes. Skipped count: none observed in executed vitest summaries.

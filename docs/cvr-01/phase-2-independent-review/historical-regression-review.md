# R8 — Historical Assurance Regression

**Objective verdict:** PASS (tracks reported separately; no silent upgrades)

| Track | Command | Result | Treatment |
|---|---|---|---|
| Phase 1 CVR | `npm run test:cvr:phase1` | 34 passed | Verdict remains `PHASE_1_VERIFIED_WITH_LIMITATIONS` |
| P0 | `npm run test:assurance:p0` | 7 passed | Preserved |
| P0.1 | `npm run test:assurance:p0-1` | 19 passed | Preserved |
| PASS-ADV-15 / E2E-EXP-01 | `npm run test:e2e-exp-01` | 10 passed | Preserved |
| E2E trust boundary | `npm run test:e2e-exposure-trust-boundary` | 1 passed | Preserved |
| SEM (passive-network incl. sem-reg) | `vitest …/passive-network` | 35 passed (20 SEM-reg) | Preserved negotiated vs offered separation tests |
| INV-CUST | `vitest …/inv-cust-inventory-custody.test.ts` | 6 passed | Remains **not** independently verified as a Phase 2 promotion; implementation-complete pending separate review |
| Intelligence | `npm run test:intelligence` | 72 passed | Preserved |
| Emergency CVR lab | `npm run test:cvr` | 5 passed | Preserved |
| Package version | inspect | `0.1.0` | Unchanged |

No evidence Phase 2 duplicated trust engines or weakened P0.1 path controls. Full monorepo suite: **not verified**.

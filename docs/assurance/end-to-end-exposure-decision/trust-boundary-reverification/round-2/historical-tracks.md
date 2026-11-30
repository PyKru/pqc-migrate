# Historical track recheck (Round 2)

Executed independently of implementer TB-REV unit suites; historical verdict documents were not rewritten.

| Track | Command / artifact | Result |
|---|---|---|
| E2E-EXP-01 | `npm run test:e2e-exp-01` | 10/10 |
| E2E-EXP-02 | `npm run test:e2e-exp-02` | 5/5 |
| E2E-EXP-03 | `npm run test:e2e-exp-03` | 9/9 |
| Cross E2E | `npm run test:e2e-exposure-trust-boundary` | 1/1 |
| Round-1 trust probe | `npm run review:e2e-trust-boundary` | 24 PASS / 0 FAIL / 1 PARTIAL |
| P0 | `npm run test:assurance:p0` | 7/7 |
| P0.1 | `npm run test:assurance:p0-1` | 19/19 |
| Assurance adversarial | `migration-assurance-adversarial.test.ts` | 18/18 |
| SEM-reg | `sem-reg-cryptographic-semantics.test.ts` | 20/20 |
| Passive / ADV-15 integrity tests | `npm run test:passive-network` (includes `artifact-integrity.test.ts`) | 35/35 |
| Intelligence | `npm run test:intelligence` | 38/38 |
| Full suite | `npm test` | 351/351 |

Prior assurance track verdicts remain separate. Green suites do **not** by themselves establish Round-2 trust-boundary closure.

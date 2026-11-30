# Round 2 baseline

| Item | Value |
|---|---|
| Tip under review | `e4b48a8` |
| Parent remediation tip lineage | `0919b78` … `e4b48a8` |
| Round-1 historical tip (unchanged verdict) | `79e3a1a` / pack `c5021b3` |
| Package | `pqc-migrate@0.1.0` |
| Node | `v22.23.4` |
| npm | `10.9.9` |
| Date (UTC) | `2026-11-30` |

## Suite baseline (executed)

| Suite | Result |
|---|---|
| `npm run review:e2e-trust-boundary` (Round-1 probe) | PASS 24 / FAIL 0 / PARTIAL 1 |
| `npm run test:e2e-exp-01` | 10/10 |
| `npm run test:e2e-exp-02` | 5/5 |
| `npm run test:e2e-exp-03` | 9/9 |
| `npm run test:e2e-exposure-trust-boundary` | 1/1 |
| `npm run test:assurance:p0` | 7/7 |
| `npm run test:assurance:p0-1` | 19/19 |
| `npx vitest run tests/integration/migration-assurance-adversarial.test.ts` | 18/18 |
| `npm run test:passive-network` (includes SEM-reg) | 35/35 |
| SEM file `sem-reg-cryptographic-semantics.test.ts` | 20/20 |
| `npm run test:intelligence` | 38/38 |
| `npm test` | **351/351** (57 files), exit 0 |

Working tree may contain dirty `docs/evidence/**` regen artifacts; they are not part of this review commit set.

# CVR-01 Phase 1 — Independent Review Round 2

**Reviewed commit:** `50cbab6`  
**Verdict:** [verdict.md](./verdict.md) → `PHASE_1_VERIFIED_WITH_LIMITATIONS`  
**Phase 2:** still unauthorized until explicitly authorized

| Artifact | Role |
|---|---|
| [verdict.md](./verdict.md) | Explicit independent verdict |
| [probe-output.txt](./probe-output.txt) | Round-2 adversarial probes |
| [r1-regression-probe-output.txt](./r1-regression-probe-output.txt) | Round-1 probe regression |
| [unit-test-output.txt](./unit-test-output.txt) | Unit suite evidence (not the verdict) |
| [reviewed-commit.txt](./reviewed-commit.txt) | Commit identity |

```bash
npx tsx scripts/cvr-phase1-r2-independent-review-probes.ts
npx tsx scripts/cvr-phase1-independent-review-probes.ts
npx vitest run tests/unit/cvr/
```

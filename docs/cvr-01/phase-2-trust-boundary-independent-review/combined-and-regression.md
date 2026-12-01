# Combined Probes and Historical Regression

## Independent probe suite

```bash
npx tsx scripts/cvr-phase2-tbear-independent-review-probes.ts
```

| Metric | Value |
|---|---|
| Total probes | 43 |
| Passed | 43 |
| Failed | 0 |
| Critical fails | 0 |
| High fails | 0 |

Artifacts: `probes/probe-results.md`, `probes/probe-results.json`.

## Historical Phase 2 regression

```bash
npx vitest run tests/unit/cvr/phase2-
```

| Metric | Value |
|---|---|
| Result | Green (HIST-02) |
| Expectation | ≥110 passed, 0 failed |

## Implementer TBEAR unit suite (reference, not sole evidence)

```bash
npx vitest run tests/unit/cvr/phase2-trust-boundary-elimination.test.ts
```

Independent review treated this as supporting evidence only; OS and chain probes above were required for the verdict.

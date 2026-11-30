# Test Execution Results

## Independent harness

```bash
npx tsx scripts/cvr-phase2-remediation-independent-review-probes.ts
```

Result: **29 passed, 0 failed** (includes META, F1–F4, X1–X8, residual confirmation).  
Artifacts: `probes/probe-results.json`, `probes/probe-results.md`.

## Package suites

See `historical-regression-results.md`. Environment: Node v22.23.4, package 0.1.0, HEAD ea06838.

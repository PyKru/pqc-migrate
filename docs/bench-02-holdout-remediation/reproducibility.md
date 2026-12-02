# Reproducibility — BENCH-02-HOLDOUT

## Environment

| Item | Value |
|---|---|
| Product baseline pin | `944612e66ba69ae9fc86ec8150266f7699b35a7b` |
| Schema | `cri-srm-1.6.0` |
| Pack tree | `docs/bench-02-holdout-remediation/` |
| Module | `bench/bench-02-holdout-remediation.ts` |
| Evidence | `docs/evidence/bench/bench-02-holdout-remediation.json` |

## Reproduce integrity + evidence lock

```bash
npm run bench:02-holdout
npm run test:bench-02-holdout
```

Expected:

1. Legacy R2/R3 holdout artifact SHA-256 values match pinned expectations.  
2. Evidence digest matches module canonicalization.  
3. `holdout=NOT_SEALED`, `scientificValidation=BENCHMARK_REMEDIATION_REQUIRED`.  
4. Custody roster has zero enrolled humans.  
5. `upgradeEligible=false`, `selfCheck=NOT APPROVED`.

## What is not reproduced here

Independent human labeling, dual-control seal open, or platform scoring against independent gold — those require external humans and a later pack.

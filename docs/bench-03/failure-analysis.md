# BENCH-03 Failure Analysis

**Self-check:** NOT APPROVED · Holdout: `NOT_SEALED`

## Observed during T1

| Observation | Detail |
|---|---|
| Impact cost | ~402s wall for 1,000 assets × 4 claims |
| Injected reconcile failure | Recovers; subsequent reconcile COMPLETED |
| Concurrency abort | Held lock → overlapping reconcile aborted |
| Freshness | Stale/reassessment-required visible before reconcile; never labeled `CURRENT` |

## Observed during T2

| Observation | Detail |
|---|---|
| Impact cost | ~7,897s (~131 min) wall for 10,000 assets × 1 claim — confirms super-linear applicability/foundation path under load |
| Store behavior | Applicability reached 10k before impact-record persist; per-asset foundation history append dominated wall-clock |
| Concurrency abort | Same held-lock abort pattern as T1 |
| Interrupted recovery | Injected `after_lock` failure then successful reconcile |
| Resources | See `results/T2-measured.json` RSS delta |

## NE policy

| Tier | When NE |
|---|---|
| T3 | Default NE on agent/CI unless `BENCH03_FORCE_T3=1` — recorded with reason, not a silent pass |

## Non-failures (honesty)

- Remaining `AWAITING_REASSESSMENT` after decision-churn reconcile is expected until reassess/impact re-run.  
- BENCH-02 holdout remaining `NOT_SEALED` is **not** a BENCH-03 defect.  
- Long T2 wall-clock is a measured reliability/scale finding, not a harness hang.

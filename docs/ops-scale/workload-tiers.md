# Scale Validation — Workload Tiers

**Self-check:** **NOT APPROVED** — tip honesty land (docs sync); store IR disposition **PASS** ([`independent-review.md`](./independent-review.md)). Production scale not established.

| Tier | Sources | Soft wall-clock budget | Intent |
|---|---|---|---|
| `T0-smoke` | 1 | 5_000 ms | Minimal local smoke |
| `T1-small` | 8 | 15_000 ms | Small cardinality |
| `T2-medium` | 32 | 45_000 ms | Medium cardinality |

## Pass / fail / NE

| Outcome | Meaning |
|---|---|
| **PASS** | Reconcile `COMPLETED` and wall-clock ≤ budget |
| **FAIL** | Reconcile incomplete/failed, or budget exceeded, or unexpected error |
| **NE** | Infrastructure could not create the tier store (not established) |

Budgets are **soft local-first** thresholds for representative evidence — **not** enterprise SLA claims.

## Separation from BENCH-03

BENCH-03 under `docs/bench-auth/` is a separately gated synthetic reliability benchmark track. Approving product SCALE-VALIDATION does **not** approve BENCH-03 workloads.

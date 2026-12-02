# BENCH-03 — Scale and Operational Reliability

| Field | Value |
|---|---|
| Track | **BENCH-03** (Request A) |
| Authorization | **`BENCH_03_AUTHORIZED`** under explicit user grant `BENCH-03-WL` |
| Workload status | `BENCH_03_SCALE_RELIABILITY_WORKLOADS_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW` |
| Evidence class | **LAB synthetic scale** — not scientific accuracy |
| Holdout | **`NOT_SEALED`** (unchanged) |
| Scientific track | **`BENCHMARK_REMEDIATION_REQUIRED`** (unchanged) |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** — tip record [`independent-review.md`](./independent-review.md) |
| Tip honesty land self-check | **NOT APPROVED** — docs sync only; does not self-approve IR |
| BENCH-04 | Separately **`BENCH_04_AUTHORIZED`** under `docs/bench-04/` (coexists; ≠ this pack) |

## What this is

Deterministic synthetic scale/reliability workloads measuring ingest, research→asset impact, claim mutation, reconciliation, concurrency abort, and interrupted-run recovery against pinned product baseline `982bb6d` (historical scientific tip `944612e` preserved in gate evidence).

## Tiers

| Tier | Assets | Status rule |
|---|---:|---|
| T1 | 1,000 | Required — measured |
| T2 | 10,000 | Required — measured or timed NE with reason |
| T3 | 100,000 | Optional — NE unless `BENCH03_FORCE_T3=1` |

## Run

```bash
npm run bench:03 -- --tiers=SMOKE          # CI smoke (40 assets)
npm run bench:03 -- --tiers=T1,T2,T3       # full authorized suite
```

## Artifacts

| Path | Role |
|---|---|
| `environment-freeze.json` | CPU/RAM/Node + pin freeze |
| `workload-manifest.json` | Seeds, fixture hash, tier targets |
| `harness/run-scale-reliability.ts` | Execution harness |
| `results/` | Per-tier raw + `metrics.json` |
| `executive-summary.md` | Headline LAB results |
| `failure-analysis.md` | Failures / NE / conflicts |
| `limitations.md` | Explicit non-claims |
| `independent-review.md` | Tip IR disposition (**PASS_WITH_LIMITATIONS**) — tip honesty land not self-approved |
| `reproducibility.md` | Reproduce instructions |
| `SHA256SUMS.json` | Artifact digests |

## Hard non-claims

- Not scientific differentiation validation  
- Not sealed-holdout evidence  
- Not enterprise readiness / production-scale certification  
- Not BENCH-04 / Phase 3 / continuous-ingest authorization  
- Not product performance-tuning authorization  
- **Not self-approved**

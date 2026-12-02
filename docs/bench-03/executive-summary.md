# BENCH-03 Executive Summary (LAB)

| Field | Value |
|---|---|
| Authorization | `BENCH_03_AUTHORIZED` (Request A / `BENCH-03-WL`) |
| Workload status | `BENCH_03_SCALE_RELIABILITY_WORKLOADS_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW` |
| Evidence class | LAB synthetic scale — **not** scientific accuracy |
| Holdout | **`NOT_SEALED`** |
| Scientific track | **`BENCHMARK_REMEDIATION_REQUIRED`** (uncured) |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** ([`independent-review.md`](./independent-review.md)) |
| Tip honesty land self-check | **NOT APPROVED** |

## Headline (measured)

| Tier | Assets | Status | Notes |
|---|---:|---|---|
| T1 | 1,000 | **MEASURED** | Impact ~402s (4 claims); reconcile conflict abort observed; watermark advanced; stale visible before reconcile |
| T2 | 10,000 | **MEASURED** | Impact ~7,897s / ~131 min (1 claim); ~1.27 assets/s; conflict abort + interrupted recovery OK |
| T3 | 100,000 | **NE** | Optional; skipped (agent/CI wall-clock/memory); set `BENCH03_FORCE_T3=1` to attempt — **no T1/T2 extrapolation** |

Exact latency/throughput: [`results/metrics.json`](./results/metrics.json).

## What this does **not** mean

- Not enterprise readiness or production SLA certification  
- Not sealed-holdout / independent scientific validation  
- Not BENCH-04 / Phase 3 / continuous-ingest authorization  
- Not implementer self-approval  

Independent Reviewer must assess before any accept narrative.

# Track A — BENCH-03 Scale and Operational Reliability (Proposal)

**Implementation status:** **`BENCH_03_AUTHORIZED`** — Request A APPROVED (user grant `BENCH-03-WL`, 2026-12-02); workloads under [`docs/bench-03/`](../bench-03/) pending Independent Review (**NOT** self-approved)

**Gate-resolution status:** `BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` (historical honesty lock retained)  
**Product pin (workload run):** `982bb6d` / `cri-srm-1.6.0` (later explicit pin; historical proposal tip `944612e` preserved in gate evidence)  
**Nature of workloads:** Deterministic **synthetic** performance/reliability fixtures — explicitly separated from scientific accuracy corpora (BENCH-02*)  
**Holdout / scientific:** still `NOT_SEALED` / `BENCHMARK_REMEDIATION_REQUIRED` — BENCH-03 does **not** cure them

## 1. Objective

Measure operational behavior of the existing platform as asset/claim/evidence workload size and concurrency grow. Produce reproducible latency, throughput, resource, reconciliation, and recovery evidence — without converting demo timings into enterprise-scale claims.

## 2. Workload tiers

| Tier | Assets (target) | Gate |
|---|---:|---|
| T1 | 1,000 | Required if authorized |
| T2 | 10,000 | Required if authorized |
| T3 | 100,000 | Optional — only if infrastructure permits; otherwise mark **NE** with reason |

Each tier varies (controlled factors):

- Research claim count and churn  
- Evidence artifact count/size  
- Asset↔claim cardinality  
- Parameter-set diversity (within catalog)  
- Mutation frequency (decision vs presentation vs OOB)  
- Reconciliation frequency  
- Concurrent operators / overlapping requests  

## 3. Metrics (required)

| Class | Measures |
|---|---|
| Throughput | ops/s for ingest, impact analysis, reconcile, mutate paths |
| Latency | p50 / p95 / p99 per operation class |
| Resources | CPU utilization; peak RSS / memory; storage growth |
| Reconciliation | Duration; conflict counts; success/fail |
| Concurrency | Conflict rate; retry/abort behavior |
| Reliability | Failure rates; interrupted-run recovery |
| Correctness under load | Watermark correctness; stale-result visibility (KNOWN_STALE vs CURRENT) |

Report per tier and per operation class. Include raw run logs and calculated summaries.

## 4. Method constraints

- Deterministic synthetic generators with versioned seeds and manifests  
- **Never** mix BENCH-03 synthetic rows into scientific accuracy headlines  
- No extrapolation from T1→T3 without measured data  
- Pin environment (CPU, RAM, disk, Node version) in a freeze file before runs  
- Benchmark-only scripts under a future `docs/bench-03/` (not created until authorized)

## 5. Planned deliverables (post-authorization only)

1. Frozen baseline + environment  
2. Reproducible workload/fixture manifest  
3. Execution scripts  
4. Raw results  
5. Metric calculations  
6. Failure analysis  
7. Independent review  
8. Explicit limitations  
9. Executive summary  

## 6. Explicit non-claims

- Not scientific differentiation validation  
- Not sealed-holdout evidence  
- Not enterprise readiness certification  
- Not authorization for product performance tuning patches (separate ask if needed)

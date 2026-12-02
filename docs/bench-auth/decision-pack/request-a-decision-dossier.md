# Decision Dossier — Request A (BENCH-03)

| Field | Value |
|---|---|
| Request | **Request A** |
| Track | BENCH-03 — Scale and Operational Reliability |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Track state | **`AUTHORIZED`** (`BENCH_03_AUTHORIZED`) |
| Decision state | **`REQUEST_A_APPROVED`** |
| Controls | [`../authorization-request.md`](../authorization-request.md) §2 Request A |
| Proposal | [`../bench-03-scale-reliability-proposal.md`](../bench-03-scale-reliability-proposal.md) |
| Execution tree | [`../../bench-03/`](../../bench-03/) — **present** |
| Self-check | **NOT APPROVED** (results pending Independent Review) |

## Decision recorded

Human (user) authorized **benchmark-only** BENCH-03 scale/reliability workloads via ENG-ORCH-01 grant `BENCH-03-WL` on 2026-12-02. Approver/date recorded on the Request A checkbox.

## In scope under this approval

- Deterministic synthetic scale/reliability fixtures (T1/T2 required; T3 optional / NE)
- Latency, throughput, resource, reconciliation, concurrency, reliability metrics
- Artifacts under `docs/bench-03/`
- Benchmark-only scripts — **no product-code modifications** under this track alone

## Still out of scope

- Product performance-tuning patches (separate engineering ask)
- Scientific differentiation / holdout sealing / independent scientific validation claims
- Phase 3 / CRI-03…05 / continuous ingest / enterprise-readiness claims
- Automatic approval of Request B

## Current evidence posture

| Item | Status |
|---|---|
| Request A APPROVED checkbox | **Checked** |
| Implementation artifacts | **Present** under `docs/bench-03/` |
| Independent review of workloads | **Pending** |
| Scientific track | Still `BENCHMARK_REMEDIATION_REQUIRED`; holdout `NOT_SEALED` |
| Request B / BENCH-04 | Also **`AUTHORIZED`** under separate ENG-ORCH-01 `BENCH-04-WL` grant — sibling approval still does not transfer |

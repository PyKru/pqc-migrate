# Decision Dossier — Request A (BENCH-03)

| Field | Value |
|---|---|
| Request | **Request A** |
| Track | BENCH-03 — Scale and Operational Reliability |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Track state | **`NOT_AUTHORIZED`** |
| Decision state | **`AWAITING_HUMAN_REQUEST_AB_DECISION`** |
| Controls | [`../authorization-request.md`](../authorization-request.md) §2 Request A |
| Proposal | [`../bench-03-scale-reliability-proposal.md`](../bench-03-scale-reliability-proposal.md) |
| Execution tree | `docs/bench-03/` — **absent** (must stay absent until APPROVED) |
| Self-check | **NOT APPROVED** |

## Decision question

Should a human authorize **benchmark-only** implementation and execution of BENCH-03 scale/reliability workloads against pinned baseline `944612e` / `cri-srm-1.6.0`, under the proposal limits?

## What is in scope if APPROVED later

- Deterministic synthetic scale/reliability fixtures (T1/T2 required; T3 optional / NE)
- Latency, throughput, resource, reconciliation, concurrency, reliability metrics
- Artifacts under a future `docs/bench-03/` only after Request A APPROVED
- Benchmark-only scripts — **no product-code modifications** under this track alone

## What remains out of scope even if APPROVED

- Product performance-tuning patches (separate engineering ask)
- Scientific differentiation / holdout sealing / independent scientific validation claims
- Phase 3 / CRI-03…05 / continuous ingest / enterprise-readiness claims
- Combined automatic approval of Request B

## Current evidence posture

| Item | Status |
|---|---|
| Gate-resolution honesty | Complete (`BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`) — **not** APPROVED |
| Decision-pack honesty | Complete (this pack) — **not** APPROVED |
| Request A APPROVED checkbox | **Unchecked** |
| Approver / date | Blank |
| Implementation artifacts | **None** |
| Scientific track | Still `BENCHMARK_REMEDIATION_REQUIRED`; holdout `NOT_SEALED` — independent of this ask |

## Engineering recommendation (not authority)

Engineering may **recommend** that the human consider Request A separately from Request B when operational reliability evidence is needed. Engineering **must not** flip the APPROVED checkbox or treat this dossier as authorization.

## Human decision surface

Record the outcome only in [`../authorization-request.md`](../authorization-request.md) §2 Request A:

- [ ] **APPROVED** — BENCH-03 implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: _______________

**Default if no response:** remain `NOT_AUTHORIZED` / `STOP_NO_IMPLEMENTATION`.

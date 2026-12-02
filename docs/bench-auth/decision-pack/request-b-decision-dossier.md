# Decision Dossier — Request B (BENCH-04)

| Field | Value |
|---|---|
| Request | **Request B** |
| Track | BENCH-04 — CBOM and Ecosystem Interoperability |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Track state | **`NOT_AUTHORIZED`** |
| Decision state | **`AWAITING_HUMAN_REQUEST_AB_DECISION`** |
| Controls | [`../authorization-request.md`](../authorization-request.md) §2 Request B |
| Proposal | [`../bench-04-cbom-interoperability-proposal.md`](../bench-04-cbom-interoperability-proposal.md) |
| Execution tree | `docs/bench-04/` — **absent** (must stay absent until APPROVED) |
| Self-check | **NOT APPROVED** |

## Decision question

Should a human authorize **benchmark-only** implementation and execution of BENCH-04 CBOM/interop workloads against pinned baseline `944612e` / `cri-srm-1.6.0`, under the proposal limits?

## What is in scope if APPROVED later

- CycloneDX / CBOM import–export conformance and **semantic** preservation checks
- Malformed / unknown-field behavior measurement; 1.7 measure-or-explicit-reject
- Independent tooling exchange where fixtures are obtainable (else **NE**)
- Artifacts under a future `docs/bench-04/` only after Request B APPROVED
- Benchmark-only scripts — **no product-code modifications** under this track alone

## What remains out of scope even if APPROVED

- Claiming industry-wide CBOM ubiquity or scientific research-intelligence validation
- Enterprise-readiness or certification claims
- Phase 3 / CRI-03…05 / continuous ingest without separate grants
- Combined automatic approval of Request A
- Silent product commitment to CycloneDX 1.7 support

## Current evidence posture

| Item | Status |
|---|---|
| Gate-resolution honesty | Complete (`BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`) — **not** APPROVED |
| Decision-pack honesty | Complete (this pack) — **not** APPROVED |
| Request B APPROVED checkbox | **Unchecked** |
| Approver / date | Blank |
| Implementation artifacts | **None** |
| Scientific track | Still `BENCHMARK_REMEDIATION_REQUIRED`; holdout `NOT_SEALED` — independent of this ask |

## Engineering recommendation (not authority)

Engineering may **recommend** that the human consider Request B separately from Request A when CBOM interoperability evidence is needed. Engineering **must not** flip the APPROVED checkbox or treat this dossier as authorization.

## Human decision surface

Record the outcome only in [`../authorization-request.md`](../authorization-request.md) §2 Request B:

- [ ] **APPROVED** — BENCH-04 implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: _______________

**Default if no response:** remain `NOT_AUTHORIZED` / `STOP_NO_IMPLEMENTATION`.

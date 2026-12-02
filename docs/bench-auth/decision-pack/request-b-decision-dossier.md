# Decision Dossier — Request B (BENCH-04)

| Field | Value |
|---|---|
| Request | **Request B** |
| Track | BENCH-04 — CBOM and Ecosystem Interoperability |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Track state | **`AUTHORIZED`** |
| Decision state | **`REQUEST_A_AND_B_APPROVED`** |
| Controls | [`../authorization-request.md`](../authorization-request.md) §2 Request B |
| Proposal | [`../bench-04-cbom-interoperability-proposal.md`](../bench-04-cbom-interoperability-proposal.md) |
| Execution tree | `docs/bench-04/` — **present** |
| Workload status | `BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE` |
| Sibling Request A / BENCH-03 | Also **`AUTHORIZED`** under separate ENG-ORCH-01 `BENCH-03-WL` grant |
| Self-check | **NOT APPROVED** (workloads await independent review) |

## Decision outcome

Human authorization recorded for **benchmark-only** BENCH-04 CBOM/interop workloads against pinned baseline `944612e` / `cri-srm-1.6.0`, under ENG-ORCH-01 explicit grant `BENCH-04-WL` (2026-12-02).

## What is in scope (authorized)

- CycloneDX / CBOM import–export conformance and **semantic** preservation checks
- Malformed / unknown-field behavior measurement; 1.7 measure-or-explicit-reject
- Independent tooling exchange where fixtures are obtainable (else **NE**)
- Artifacts under `docs/bench-04/`
- Benchmark-only scripts — **no product-code modifications** under this track alone
- Distinct from ADV-DISC-008 schema CI

## What remains out of scope

- Claiming industry-wide CBOM ubiquity or scientific research-intelligence validation
- Enterprise-readiness or certification claims
- Phase 3 / CRI-03…05 / continuous ingest without separate grants
- Combined automatic approval of Request A / BENCH-03
- Silent product commitment to CycloneDX 1.7 support
- Self-approval of this workload pack

## Evidence posture

| Item | Status |
|---|---|
| Gate-resolution honesty | Complete — **not** itself APPROVED |
| Decision-pack honesty | Complete |
| Request B APPROVED checkbox | **Checked** |
| Approver / date | User (ENG-ORCH-01 `BENCH-04-WL`) / 2026-12-02 |
| Implementation artifacts | `docs/bench-04/` + `docs/evidence/bench/bench-04-workloads.json` |
| Scientific track | Still `BENCHMARK_REMEDIATION_REQUIRED`; holdout `NOT_SEALED` — independent |

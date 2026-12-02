# BENCH-03 / BENCH-04 Authorization Proposal

**Status:** **GATE RESOLUTION + DECISION-PACK HONESTY COMPLETE — REQUEST B APPROVED (BENCH-04); REQUEST A NOT AUTHORIZED**  
**Published:** 2026-12-01 · **Gate resolved:** 2026-12-02 · **Decision pack:** 2026-12-02 · **BENCH-04-WL:** 2026-12-02  
**Engineering slices:** `BENCH-AUTH-GATE-RESOLUTION` · `BENCH-REQUEST-AB-DECISION-PACK` · `BENCH-04-WL`  
**Gate-resolution status:** `BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`  
**Decision-pack status:** `BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`  
**Decision state:** `REQUEST_B_APPROVED_REQUEST_A_AWAITING`  
**Product baseline (proposed pin):** `944612e66ba69ae9fc86ec8150266f7699b35a7b`  
**Research schema:** `cri-srm-1.6.0`

## Scientific posture (unchanged)

| Item | Status |
|---|---|
| BENCH-02 … R3 scientific track | `BENCHMARK_REMEDIATION_REQUIRED` (`a7db694`) |
| External independent scientific reviewers | Unavailable |
| Holdout | `NOT_SEALED` — must not be described as sealed |
| Independent scientific validation claim | **Forbidden** under this proposal |

Performance and interoperability benchmarks **do not** cure scientific-independence gaps.

## Documents in this pack

| File | Purpose |
|---|---|
| `authorization-request.md` | Formal dual-track authorization ask (separate approvals) |
| `authorization-gate-status.md` | Latest per-track gate audit |
| `authorization-gate-status.json` | Pack-local machine-readable gate state |
| `gate-resolution.md` | Authorized gate-resolution honesty record |
| [`decision-pack/`](./decision-pack/) | Request A/B decision-pack honesty + live decision state |
| `bench-03-scale-reliability-proposal.md` | Track A scope, metrics, fixtures, limits |
| `bench-04-cbom-interoperability-proposal.md` | Track B scope, metrics, fixtures, limits |
| `shared-constraints.md` | Cross-cutting restrictions and non-claims |
| [`../bench-04/`](../bench-04/) | BENCH-04 workload execution tree (Request B APPROVED) |

## Machine lock

| Artifact | Role |
|---|---|
| `bench/authorization-gate.ts` | Gate-resolution status constants + digest helpers |
| `docs/evidence/bench/authorization-gate.json` | Canonical gate-resolution evidence |
| `tests/unit/bench/authorization-gate.test.ts` | Gate-resolution automated enforcement |
| `bench/request-ab-decision-pack.ts` | Decision-pack status constants + digest helpers |
| `docs/evidence/bench/request-ab-decision-pack.json` | Canonical decision-pack evidence |
| `tests/unit/bench/request-ab-decision-pack.test.ts` | Decision-pack automated enforcement |
| `bench/bench-04-workloads.ts` | BENCH-04 workload SoT + runner |
| `docs/evidence/bench/bench-04-workloads.json` | BENCH-04 workload evidence |
| `tests/unit/bench/bench-04-workloads.test.ts` | BENCH-04 automated lock |

## Boundary

- **BENCH-03:** still **NOT_AUTHORIZED** — do not create `docs/bench-03/` until Request A APPROVED.  
- **BENCH-04:** **AUTHORIZED** under ENG-ORCH-01 `BENCH-04-WL`; workloads under `docs/bench-04/`; **not** self-approved.  
- Gate-resolution / decision-pack honesty **did not** themselves authorize tracks.  
- ADV-DISC-008 schema CI ≠ BENCH-04 workloads.

**Current gate (see `authorization-gate-status.md` + `decision-pack/`):** BENCH-03 **NOT_AUTHORIZED**; BENCH-04 **AUTHORIZED**; decision **`REQUEST_B_APPROVED_REQUEST_A_AWAITING`**.

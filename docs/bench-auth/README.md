# BENCH-03 / BENCH-04 Authorization Pack

| Field | Value |
|---|---|
| Gate-resolution status | **`BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`** |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Decision state | **`REQUEST_A_AND_B_APPROVED`** |
| Enforcement | **`STOP_UNAUTHORIZED_TRACKS_ONLY`** |
| BENCH-03 (Request A) | **`AUTHORIZED`** — workloads under [`../bench-03/`](../bench-03/) (IR pending; **not** self-approved) |
| BENCH-04 (Request B) | **`AUTHORIZED`** — workloads under [`../bench-04/`](../bench-04/) (IR pending; **not** self-approved) |
| Holdout | **`NOT_SEALED`** |
| Scientific | `BENCHMARK_REMEDIATION_REQUIRED` |
| Controls | [`authorization-request.md`](./authorization-request.md) |

## Documents

| Path | Role |
|---|---|
| [`authorization-request.md`](./authorization-request.md) | Human APPROVED checkboxes (Request A + Request B) |
| [`authorization-gate-status.md`](./authorization-gate-status.md) | Live gate status |
| [`authorization-gate-status.json`](./authorization-gate-status.json) | Machine gate status |
| [`gate-resolution.md`](./gate-resolution.md) | Gate-resolution honesty narrative |
| [`shared-constraints.md`](./shared-constraints.md) | Shared non-claims / constraints |
| [`bench-03-scale-reliability-proposal.md`](./bench-03-scale-reliability-proposal.md) | BENCH-03 proposal |
| [`bench-04-cbom-interoperability-proposal.md`](./bench-04-cbom-interoperability-proposal.md) | BENCH-04 proposal |
| [`decision-pack/`](./decision-pack/) | Request A/B decision dossiers + readiness |

## Evidence

- Gate: [`../evidence/bench/authorization-gate.json`](../evidence/bench/authorization-gate.json)
- Decision pack: [`../evidence/bench/request-ab-decision-pack.json`](../evidence/bench/request-ab-decision-pack.json)
- BENCH-03 workloads: [`../evidence/bench/bench-03-workloads.json`](../evidence/bench/bench-03-workloads.json)
- BENCH-04 workloads: [`../evidence/bench/bench-04-workloads.json`](../evidence/bench/bench-04-workloads.json)

## Non-claims

Gate/decision honesty and per-track APPROVED grants do **not** imply sealed holdout, enterprise readiness, Phase 3 expansion beyond already-on-main scopes, continuous-ingestion-ready, or self-approval of workload results.

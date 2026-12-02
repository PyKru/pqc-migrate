# BENCH-03 / BENCH-04 Authorization Proposal

**Status:** **GATE RESOLUTION COMPLETE — TRACK IMPLEMENTATION NOT AUTHORIZED**  
**Published:** 2026-12-01 · **Gate resolved:** 2026-12-02  
**Engineering slice:** `BENCH-AUTH-GATE-RESOLUTION`  
**Gate-resolution status:** `BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`  
**Product baseline (proposed pin):** `944612e66ba69ae9fc86ec8150266f7699b35a7b`  
**Research schema:** `cri-srm-1.6.0`

## Scientific posture (unchanged)

| Item | Status |
|---|---|
| BENCH-02 … R3 scientific track | `BENCHMARK_REMEDIATION_REQUIRED` (`a7db694`) |
| External independent scientific reviewers | Unavailable |
| Holdout | `NOT_SEALED` — must not be described as sealed |
| Independent scientific validation claim | **Forbidden** under this proposal |

Performance and interoperability benchmarks, if later authorized, **do not** cure scientific-independence gaps.

## Documents in this pack

| File | Purpose |
|---|---|
| `authorization-request.md` | Formal dual-track authorization ask (separate approvals) |
| `authorization-gate-status.md` | Latest per-track gate audit (NOT_AUTHORIZED until APPROVED) |
| `authorization-gate-status.json` | Pack-local machine-readable gate state |
| `gate-resolution.md` | Authorized gate-resolution honesty record |
| `bench-03-scale-reliability-proposal.md` | Track A scope, metrics, fixtures, limits |
| `bench-04-cbom-interoperability-proposal.md` | Track B scope, metrics, fixtures, limits |
| `shared-constraints.md` | Cross-cutting restrictions and non-claims |

## Machine lock

| Artifact | Role |
|---|---|
| `bench/authorization-gate.ts` | Status constants + digest helpers |
| `docs/evidence/bench/authorization-gate.json` | Canonical digest-locked evidence |
| `tests/unit/bench/authorization-gate.test.ts` | Automated enforcement |

## Stop condition

**Stop at the authorization boundary.** Do not begin BENCH-03 or BENCH-04 workload generation, execution, or product changes until each track receives **explicit separate approval**.

Gate-resolution complete (`BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`) **does not** authorize track implementation.

**Current gate (see `authorization-gate-status.md`):** BENCH-03 **NOT_AUTHORIZED**; BENCH-04 **NOT_AUTHORIZED**.

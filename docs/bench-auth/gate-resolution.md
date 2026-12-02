# BENCH-03 / BENCH-04 Authorization Gate Resolution

| Field | Value |
|---|---|
| Assignment | `BENCH-AUTH-GATE-RESOLUTION` (explicit per-slice grant) |
| Gate-resolution status | **`BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`** |
| Track A (BENCH-03) | **`NOT_AUTHORIZED`** |
| Track B (BENCH-04) | **`NOT_AUTHORIZED`** |
| Enforcement | **`STOP_NO_IMPLEMENTATION`** |
| Product baseline preserved | `944612e` / `cri-srm-1.6.0` |
| Scientific status preserved | `BENCHMARK_REMEDIATION_REQUIRED` · holdout `NOT_SEALED` |
| Machine evidence | [`docs/evidence/bench/authorization-gate.json`](../evidence/bench/authorization-gate.json) |
| Module | `bench/authorization-gate.ts` |
| Self-check | **NOT APPROVED** — awaiting independent review |

## Purpose

Close the **authorization-gate enforcement gap** for BENCH-03 / BENCH-04 without inventing track approvals:

1. Keep both tracks **`NOT_AUTHORIZED`** until a human **APPROVED** checkbox exists per track in [`authorization-request.md`](./authorization-request.md).
2. Reject inferences that treat proposals, scientific remediation status, EXT-SCI packs, or this gate-resolution slice as track approval.
3. Lock the posture in machine-readable evidence + unit tests.
4. Confirm `docs/bench-03/` and `docs/bench-04/` execution trees remain **absent**.

## What this slice resolves

| Gap | Resolution |
|---|---|
| Static Dec-1 audit without machine lock | `bench/authorization-gate.ts` + evidence digest |
| No automated checkbox / tree guards | `tests/unit/bench/authorization-gate.test.ts` |
| Ambiguous “proposal exists ⇒ authorized” reading | Explicit rejected-inference list includes `gate-resolution-slice-as-track-approval` |
| Auth register silence on BENCH tracks | Master roadmap register lists gate-resolution complete / tracks NOT_AUTHORIZED |

## What this slice does **not** do

- Does **not** check **APPROVED** for Request A or Request B
- Does **not** create BENCH-03 / BENCH-04 workload trees or run scale / CBOM benches
- Does **not** authorize Phase 3, CRI-01…05 product capability, continuous ingest/scale programs
- Does **not** invent organizational `ACCEPTED_RISK` owners
- Does **not** seal the scientific holdout or claim independent scientific validation
- Does **not** self-approve — Independent Reviewer required

## Required for future track authorization

Each desired track still needs **explicit separate** human evidence in [`authorization-request.md`](./authorization-request.md):

1. Checked **APPROVED** for that track only  
2. Approver identity + date  
3. Then — and only then — create the matching `docs/bench-03/` or `docs/bench-04/` pack under that track’s proposal limits  

A combined “authorize benchmarks” reading remains **rejected**.

## Explicit non-claims

See `nonClaims` in the evidence JSON. Gate-resolution complete ≠ track implementation authorized.

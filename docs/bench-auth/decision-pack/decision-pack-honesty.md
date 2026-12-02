# BENCH Request A/B Decision-Pack Honesty

| Field | Value |
|---|---|
| Assignment | `BENCH-REQUEST-AB-DECISION-PACK` (explicit per-slice grant) |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Human decision state | **`REQUEST_B_APPROVED_REQUEST_A_AWAITING`** |
| Track A (Request A / BENCH-03) | **`NOT_AUTHORIZED`** |
| Track B (Request B / BENCH-04) | **`AUTHORIZED`** (post–decision-pack human APPROVED via ENG-ORCH-01 `BENCH-04-WL`) |
| Enforcement | **`STOP_UNAUTHORIZED_TRACKS_ONLY`** |
| Product baseline preserved | `944612e` / `cri-srm-1.6.0` |
| Scientific status preserved | `BENCHMARK_REMEDIATION_REQUIRED` · holdout `NOT_SEALED` |
| Controls file | [`../authorization-request.md`](../authorization-request.md) |
| Machine evidence | [`../../evidence/bench/request-ab-decision-pack.json`](../../evidence/bench/request-ab-decision-pack.json) |
| Module | `bench/request-ab-decision-pack.ts` |
| Self-check | **NOT APPROVED** — BENCH-04 workloads await independent review; this pack does not self-approve |

## Purpose

Close the **Request A/B decision-pack honesty** gap and keep live per-track decision state accurate:

1. Keep Request A **`NOT_AUTHORIZED`** until a human **APPROVED** checkbox exists for Request A.
2. Record Request B **APPROVED** only when the controls file checkbox is checked (ENG-ORCH-01 `BENCH-04-WL`).
3. Reject inferences that treat gate-resolution complete or decision-pack honesty alone as track approval.
4. Lock the posture in machine-readable evidence + unit tests.
5. Confirm `docs/bench-03/` remains **absent**; `docs/bench-04/` is present only after Request B APPROVED.

## What the original honesty slice resolved

| Gap | Resolution |
|---|---|
| Gate resolution complete but no decision-facing dossiers | Request A / Request B dossiers + readiness matrix |
| Ambiguous “decision pack / honesty complete ⇒ authorized” reading | Explicit rejected-inference list; APPROVED remains a human control |
| Auth register silence on Request A/B decision pack | Master roadmap register lists decision-pack honesty complete |
| No automated decision-pack claim guards | `tests/unit/bench/request-ab-decision-pack.test.ts` |

## What this pack does **not** do

- Does **not** check **APPROVED** for Request A
- Does **not** authorize BENCH-03 implementation
- Does **not** authorize Phase 3 / CRI / continuous ingest / scale
- Does **not** self-approve BENCH-04 workload results (IR required)
- Does **not** claim ADV-008 schema CI is a substitute for BENCH-04 semantic workloads

## Live decision note

Decision-pack honesty completion preceded Request B APPROVED. The APPROVED checkbox in [`../authorization-request.md`](../authorization-request.md) §2 Request B is the human control; ENG-ORCH-01 recorded the explicit grant. Workloads: [`../../bench-04/`](../../bench-04/).

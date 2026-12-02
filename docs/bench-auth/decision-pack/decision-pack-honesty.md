# BENCH Request A/B Decision-Pack Honesty

| Field | Value |
|---|---|
| Assignment | `BENCH-REQUEST-AB-DECISION-PACK` (explicit per-slice grant) |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Human decision state | **`REQUEST_A_AND_B_APPROVED`** |
| Track A (Request A / BENCH-03) | **`AUTHORIZED`** (ENG-ORCH-01 `BENCH-03-WL`) |
| Track B (Request B / BENCH-04) | **`AUTHORIZED`** (ENG-ORCH-01 `BENCH-04-WL`) |
| Enforcement | **`STOP_UNAUTHORIZED_TRACKS_ONLY`** |
| Product baseline preserved | `944612e` / `cri-srm-1.6.0` |
| Scientific status preserved | `BENCHMARK_REMEDIATION_REQUIRED` · holdout `NOT_SEALED` |
| Controls file | [`../authorization-request.md`](../authorization-request.md) |
| Machine evidence | [`../../evidence/bench/request-ab-decision-pack.json`](../../evidence/bench/request-ab-decision-pack.json) |
| Module | `bench/request-ab-decision-pack.ts` |
| Self-check | **NOT APPROVED** — BENCH-03 and BENCH-04 workloads await independent review; this pack does not self-approve |

## Purpose

Close the **Request A/B decision-pack honesty** gap and keep live per-track decision state accurate:

1. Record Request A **APPROVED** only when the controls file checkbox is checked (ENG-ORCH-01 `BENCH-03-WL`).
2. Record Request B **APPROVED** only when the controls file checkbox is checked (ENG-ORCH-01 `BENCH-04-WL`).
3. Reject inferences that treat gate-resolution complete or decision-pack honesty alone as track approval.
4. Reject inferences that treat one track's approval as the other track's approval.
5. Lock the posture in machine-readable evidence + unit tests.
6. Confirm `docs/bench-03/` and `docs/bench-04/` are both present after their respective APPROVED grants.

## Non-claims

- Not Phase 3 / continuous-ingestion-ready / production-scale-established
- Not holdout sealed / not independent scientific validation
- Not enterprise ready
- **Not self-approved** for either workload track (`not_bench_03_self_approved`, `not_bench_04_self_approved`)

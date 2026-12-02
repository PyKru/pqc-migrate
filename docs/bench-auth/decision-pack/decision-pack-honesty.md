# BENCH Request A/B Decision-Pack Honesty

| Field | Value |
|---|---|
| Assignment | `BENCH-REQUEST-AB-DECISION-PACK` (explicit per-slice grant) |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Human decision state | **`AWAITING_HUMAN_REQUEST_AB_DECISION`** |
| Track A (Request A / BENCH-03) | **`NOT_AUTHORIZED`** |
| Track B (Request B / BENCH-04) | **`NOT_AUTHORIZED`** |
| Enforcement | **`STOP_NO_IMPLEMENTATION`** |
| Product baseline preserved | `944612e` / `cri-srm-1.6.0` |
| Scientific status preserved | `BENCHMARK_REMEDIATION_REQUIRED` · holdout `NOT_SEALED` |
| Controls file | [`../authorization-request.md`](../authorization-request.md) |
| Machine evidence | [`../../evidence/bench/request-ab-decision-pack.json`](../../evidence/bench/request-ab-decision-pack.json) |
| Module | `bench/request-ab-decision-pack.ts` |
| Self-check | **NOT APPROVED** — awaiting independent review |

## Purpose

Close the **Request A/B decision-pack honesty** gap without inventing track approvals or workload trees:

1. Keep both tracks **`NOT_AUTHORIZED`** until a human **APPROVED** checkbox exists per track in [`../authorization-request.md`](../authorization-request.md).
2. Present separate, decision-ready dossiers for Request A and Request B so humans can APPROVE / DENY / DEFER **per track**.
3. Reject inferences that treat gate-resolution complete, this decision-pack slice, proposals, scientific remediation, EXT-SCI packs, Phase 3 kickoff readiness, or combined “authorize benchmarks” readings as track approval.
4. Lock the posture in machine-readable evidence + unit tests.
5. Confirm `docs/bench-03/` and `docs/bench-04/` execution trees remain **absent**.

## What this slice resolves

| Gap | Resolution |
|---|---|
| Gate resolution complete but no decision-facing dossiers | Request A / Request B dossiers + readiness matrix |
| Ambiguous “decision pack / honesty complete ⇒ authorized” reading | Explicit `AWAITING_HUMAN_REQUEST_AB_DECISION` + rejected inference list |
| Auth register silence on Request A/B decision pack | Master roadmap register lists decision-pack honesty complete / tracks still NOT_AUTHORIZED |
| No automated decision-pack claim guards | `tests/unit/bench/request-ab-decision-pack.test.ts` |

## What this slice does **not** do

- Does **not** check **APPROVED** for Request A or Request B
- Does **not** emit `BENCH_03_AUTHORIZED`
- Does **not** emit `BENCH_04_AUTHORIZED`
- Does **not** create BENCH-03 / BENCH-04 workload trees or run scale / CBOM benches
- Does **not** authorize Phase 3, CRI-01…05 product capability, continuous ingest/scale programs
- Does **not** invent organizational `ACCEPTED_RISK` owners
- Does **not** seal the scientific holdout or claim independent scientific validation
- Does **not** self-approve — Independent Reviewer required

## Required for future track authorization

Each desired track still needs **explicit separate** human evidence in [`../authorization-request.md`](../authorization-request.md):

1. Checked **APPROVED** for that track only  
2. Approver identity + date  
3. Then — and only then — create the matching `docs/bench-03/` or `docs/bench-04/` pack under that track’s proposal limits  

A reading that “decision-pack honesty complete ⇒ track authorized” remains **rejected**.

## Explicit non-claims

See `nonClaims` in the evidence JSON. Decision-pack honesty complete ≠ Request A/B APPROVED ≠ workload authorization.

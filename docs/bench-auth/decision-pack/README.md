# BENCH Request A/B Decision Pack

| Field | Value |
|---|---|
| Assignment | `BENCH-REQUEST-AB-DECISION-PACK` (explicit per-slice grant) |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Human decision state | **`REQUEST_B_APPROVED_REQUEST_A_AWAITING`** |
| Track A (Request A / BENCH-03) | **`NOT_AUTHORIZED`** |
| Track B (Request B / BENCH-04) | **`AUTHORIZED`** |
| Enforcement | **`STOP_UNAUTHORIZED_TRACKS_ONLY`** |
| Controls file | [`../authorization-request.md`](../authorization-request.md) |
| Machine evidence | [`../../evidence/bench/request-ab-decision-pack.json`](../../evidence/bench/request-ab-decision-pack.json) |
| Module | `bench/request-ab-decision-pack.ts` |
| Self-check | **NOT APPROVED** — BENCH-04 workloads await independent review |

**Decision-pack honesty complete ≠ automatic track approval.** Request B APPROVED is recorded in the shared controls file under ENG-ORCH-01 `BENCH-04-WL`. Do **not** authorize BENCH-03 implementation. Do **not** create `docs/bench-03/`. BENCH-04 trees live under [`../../bench-04/`](../../bench-04/).

## Pack contents

| Doc | Role |
|---|---|
| [`decision-pack-honesty.md`](./decision-pack-honesty.md) | Honesty narrative + live decision note |
| [`request-a-decision-dossier.md`](./request-a-decision-dossier.md) | Human-facing Request A (BENCH-03) decision dossier |
| [`request-b-decision-dossier.md`](./request-b-decision-dossier.md) | Human-facing Request B (BENCH-04) decision dossier |
| [`decision-readiness-matrix.md`](./decision-readiness-matrix.md) | Prerequisites / readiness vs authorization |
| [`authorization-gate-status.md`](./authorization-gate-status.md) | Pack-local gate audit |
| [`authorization-gate-status.json`](./authorization-gate-status.json) | Machine-readable pack-local gate audit |

## Boundary

This pack tracks decision-facing honesty and live per-track APPROVED state. It does **not** authorize BENCH-03, Phase 3 / CRI-03…05, continuous ingest/scale, invent organizational `ACCEPTED_RISK` owners, or self-approve BENCH-04 IR.

# BENCH Request A/B Decision Pack

| Field | Value |
|---|---|
| Assignment | `BENCH-REQUEST-AB-DECISION-PACK` (explicit per-slice grant) |
| Decision-pack status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Human decision state | **`AWAITING_HUMAN_REQUEST_AB_DECISION`** |
| Track A (Request A / BENCH-03) | **`NOT_AUTHORIZED`** |
| Track B (Request B / BENCH-04) | **`NOT_AUTHORIZED`** |
| Enforcement | **`STOP_NO_IMPLEMENTATION`** |
| Controls file | [`../authorization-request.md`](../authorization-request.md) |
| Machine evidence | [`../../evidence/bench/request-ab-decision-pack.json`](../../evidence/bench/request-ab-decision-pack.json) |
| Module | `bench/request-ab-decision-pack.ts` |
| Self-check | **NOT APPROVED** — awaiting independent review |

**Decision-pack honesty complete ≠ Request A/B APPROVED.** Do **not** emit `BENCH_03_AUTHORIZED`. Do **not** emit `BENCH_04_AUTHORIZED`. Do **not** create `docs/bench-03/` or `docs/bench-04/` execution trees under this slice.

## Pack contents

| Doc | Role |
|---|---|
| [`decision-pack-honesty.md`](./decision-pack-honesty.md) | Honesty narrative + what this slice does / does not do |
| [`request-a-decision-dossier.md`](./request-a-decision-dossier.md) | Human-facing Request A (BENCH-03) decision dossier |
| [`request-b-decision-dossier.md`](./request-b-decision-dossier.md) | Human-facing Request B (BENCH-04) decision dossier |
| [`decision-readiness-matrix.md`](./decision-readiness-matrix.md) | Prerequisites / readiness vs authorization |
| [`authorization-gate-status.md`](./authorization-gate-status.md) | Pack-local gate audit |
| [`authorization-gate-status.json`](./authorization-gate-status.json) | Machine-readable pack-local gate audit |

## Boundary

This pack establishes **decision-facing honesty artifacts and locks only**. It does **not** approve workloads, run scale/CBOM benches, modify product code, authorize Phase 3 / CRI-03…05, continuous ingest/scale, or invent organizational `ACCEPTED_RISK` owners.

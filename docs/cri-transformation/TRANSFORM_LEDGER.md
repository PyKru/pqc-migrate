# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B13 tip (IR) | `abd52e7` → **PASS** |
| B14 tip (IR) | `28061363d5352956d5f948aa34182383bb4d1a02` → **PASS** |
| B14 implementation | `3c486ef183be641ab5ceba4cac5c0208d9cb07f7` |
| B15 implementation | `cdc3fda0a8ab58d9ff5cd293cc3d8e02f472161b` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance}/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability façades (TX-P3-RI … TX-P6-ASR) ≠ product Phase-3 hold.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B14 **402** / B15 **410** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B14-001 | Shared domain + RI/Discovery/PQM façades | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` boundary + façade | `IN_PROGRESS` |
| TX-P4-DISC | `capabilities/discovery` boundary + façade | `IN_PROGRESS` |
| TX-P5-PQM | `capabilities/pqc_migration` planning/assessment façade | `IN_PROGRESS` |
| TX-P6-ASR | `capabilities/assurance` façade over cvr/ | `IN_PROGRESS` |
| TX-B15-001 | Assurance capability boundary/façade (`cdc3fda`) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B13 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B14 | `2806136` | **PASS** |

### B15 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B15** |
| Scope | TX-P6-ASR **small reversible first slice**: non-empty `capabilities/assurance/` boundary + curated façade over `cvr/` (disclaimer, evidence-broker auth, reviewer identity/authz, state-machine guards, CRI-00 honesty markers). Does **not** weaken evidence isolation / identity / auth; does **not** rewrite verdicts. No file moves / dual-inventory merge / rename. Holds unchanged. |
| Out of scope | Moving `cvr/*`; star-export of cvr; verdict rewrite APIs; hold reopen. |

Update after Independent Review of B15.

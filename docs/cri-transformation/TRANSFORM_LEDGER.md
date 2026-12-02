# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B12 tip (IR) | `71d0c8b` → **PASS** |
| B13 tip (IR) | `abd52e72e7cd2fa2515616fee417fc7add758fc1` → **PASS** |
| B13 implementation | `b5e28d9330c79aba3ccb1ea8882f8876a37563c1` |
| B14 implementation | `3c486ef183be641ab5ceba4cac5c0208d9cb07f7` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration}/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability façades (TX-P3-RI / TX-P4-DISC / TX-P5-PQM) ≠ product Phase-3 hold.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B13 **394** / B14 **402** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B13-001 | Shared domain + RI/Discovery façades | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` boundary + façade | `IN_PROGRESS` |
| TX-P4-DISC | `capabilities/discovery` boundary + façade | `IN_PROGRESS` |
| TX-P5-PQM | `capabilities/pqc_migration` planning/assessment façade | `IN_PROGRESS` |
| TX-B14-001 | PQM capability boundary/façade (`3c486ef`) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P6-ASR | Assurance capability extraction | `DISCOVERED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B12 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B13 | `abd52e7` | **PASS** |

### B14 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B14** |
| Scope | TX-P5-PQM **small reversible first slice**: non-empty `capabilities/pqc_migration/` boundary + curated façade over `migration/` (**planning + assessment + Model A labels**). Planning ≠ execution ≠ cutover; **no** production migrate auth; execution APIs **not** re-exported. No file moves / dual-inventory merge / rename. Holds unchanged. |
| Out of scope | Moving `migration/*`; re-exporting `migration/execution`; Assurance façade; hold reopen. |

Update after Independent Review of B14.

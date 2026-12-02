# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B14 tip (IR) | `28061363d5352956d5f948aa34182383bb4d1a02` → **PASS** |
| B15 tip (IR) | `8976bca8d06bdad83ee34fde47ff47d203c3c344` → **PASS** |
| B15 implementation | `cdc3fda0a8ab58d9ff5cd293cc3d8e02f472161b` |
| B16 implementation | `960e552ffbb733093841f1da9c584fd198747d3c` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability façades (TX-P3-RI … TX-P7-RES) ≠ product Phase-3 hold.

---

## Milestone — B01–B15 verified

Shared domain seeds (B01–B11) + capability façades `ri` / `discovery` / `pqc_migration` / `assurance` (B12–B15) are **VERIFIED** via successive Independent Review PASSes. Tip at B15 IR: `8976bca` (edges **410** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B15 **410** / B16 **416** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B15-001 | Shared domain + RI/Discovery/PQM/Assurance façades | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` boundary + façade | `IN_PROGRESS` |
| TX-P4-DISC | `capabilities/discovery` boundary + façade | `IN_PROGRESS` |
| TX-P5-PQM | `capabilities/pqc_migration` planning/assessment façade | `IN_PROGRESS` |
| TX-P6-ASR | `capabilities/assurance` façade over cvr/ | `IN_PROGRESS` |
| TX-P7-RES | `capabilities/resilience_posture` façade over assess/posture SoT | `IN_PROGRESS` |
| TX-B16-001 | Resilience-posture capability boundary/façade | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B14 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B15 | `8976bca` | **PASS** |

### B16 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B16** |
| Scope | TX-P7-RES **small reversible first slice**: non-empty `capabilities/resilience_posture/` boundary + curated façade over existing assess/posture SoT (`shared/domain/policy/risk-posture`, `engines/risk/maturity`, `migration/assessment`). Does **not** claim certification, authorize production cutover, or reopen holds. No file moves / dual-inventory merge / rename. Holds unchanged. |
| Out of scope | Moving engines/migration assess modules; star-export; empty placeholder packages; NIST/product certification claims. |

Update after Independent Review of B16.

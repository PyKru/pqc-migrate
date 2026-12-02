# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B15 tip (IR) | `8976bca8d06bdad83ee34fde47ff47d203c3c344` → **PASS** |
| B16 tip (IR) | `f3de2ac212af3c25e1f0f6e8e3a11c390a00feea` → **PASS** |
| B16 implementation | `960e552ffbb733093841f1da9c584fd198747d3c` |
| B17 implementation | `6e6b8a8b7d63599470184c552f459af95d4b650f` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B16 verified

Shared domain seeds (B01–B11) + capability façades `ri` / `discovery` / `pqc_migration` / `assurance` / `resilience_posture` (B12–B16) are **VERIFIED** via successive Independent Review PASSes. Tip at B16 IR: `f3de2ac` (edges **416** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B16 **416** / B17 **421** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B16-001 | Shared domain + RI/Discovery/PQM/Assurance/Resilience façades | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` boundary + façade | `IN_PROGRESS` |
| TX-P4-DISC | `capabilities/discovery` boundary + façade | `IN_PROGRESS` |
| TX-P5-PQM | `capabilities/pqc_migration` planning/assessment façade | `IN_PROGRESS` |
| TX-P6-ASR | `capabilities/assurance` façade over cvr/ | `IN_PROGRESS` |
| TX-P7-RES | `capabilities/resilience_posture` façade over assess/posture SoT | `IN_PROGRESS` |
| TX-P8-APP | `apps/cli` thin entry; legacy `cli/` remains SoT | `IN_PROGRESS` |
| TX-B17-001 | Apps CLI thin entry (capability façade routing) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B15 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B16 | `f3de2ac` | **PASS** |

### B17 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B17** |
| Scope | TX-P8-APP **small reversible first slice**: non-empty `apps/cli/` thin entry that routes capability discovery through existing façades and documents that working CLI SoT remains `cli/pqc-migrate.ts`. Does **not** rewrite the working CLI. No empty `apps/api` / `apps/web` theater. No dual-inventory merge / rename / mass moves. Holds unchanged. |
| Out of scope | Rewriting `cli/*`; empty sibling app packages; dual-inventory merge; product rename. |

Update after Independent Review of B17.

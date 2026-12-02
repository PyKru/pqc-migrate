# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B17 tip (IR) | `3b2dede9de6b606f5429497da5cb3d59184c5e69` → **PASS** |
| B18 tip (IR) | `fde6d69dcd416cfdce9589f644fd722f884a4fa1` → **PASS** |
| B18 implementation | `50c3857c8ca33e7996366c24fda4242549938766` |
| B19 implementation | `3a1b644170b149bb4f7de1dca1cf7364cfbadcc6` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B18 verified

Shared domain seeds + capability façades + `apps/cli` thin entry + first RI leaf (`errors`) are **VERIFIED**. Tip at B18 IR: `fde6d69` (edges **423** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B18 **423** / B19 **425** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B18-001 | Shared domain + façades + apps/cli + errors leaf | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves (`errors`, `ids`) | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B19-001 | Second reversible leaf extract: `cri/ids` → `capabilities/ri/ids` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B17 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B18 | `fde6d69` | **PASS** |

### B19 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B19** |
| Scope | TX-P3-RI **second reversible leaf module extract**: move `cri/ids.ts` SoT into `capabilities/ri/ids.ts`; leave compatibility re-export at `cri/ids.ts`. Same function identity before/after. Same pattern as B18 `errors`. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename. |

Update after Independent Review of B19.

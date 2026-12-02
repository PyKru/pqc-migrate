# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B24 tip (IR) | `08ae1ace46f19ba8f6b39390d41889b62e070f39` → **PASS** |
| B25 tip (IR) | `9078f7d89f61b13dbbf43daec85a2fc93113bc9c` → **PASS** |
| B25 implementation | `c01b609ab439a7cf46c1fb924ebee4a2205a3fc9` |
| B26 implementation | `7ca43b2937d9124e3e4b4b78f94c8d41039e252b` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B25 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `cri-03-authorization` are **VERIFIED**. Tip at B25 IR: `9078f7d` (edges **438** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B25 **438** / B26 **440** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B25-001 | Shared domain + façades + apps/cli + RI leaves through cri-03-authorization | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through cri-04-authorization | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B26-001 | Ninth reversible leaf extract: `cri/cri-04-authorization` → `capabilities/ri/cri-04-authorization` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B24 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B25 | `9078f7d` | **PASS** |

### B26 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B26** |
| Scope | TX-P3-RI **ninth reversible leaf module extract**: move `cri/cri-04-authorization.ts` SoT into `capabilities/ri/cri-04-authorization.ts`; leave compatibility re-export at `cri/cri-04-authorization.ts`. Retains CRI-00 EXTERNAL_HOLD / A1 ADVANCED_NOT_COMPLETE honesty; does not authorize CRI-05 or Phase 3. Same function identity before/after. Same pattern as B18–B25. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen. |

Update after Independent Review of B26.

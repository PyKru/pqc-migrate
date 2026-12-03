# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B47 tip (IR) | `21f670d1c1a849644aac90e0db27887b8e2d37e9` → **PASS** |
| B48 tip (IR) | `bb08f9d7b4d37d427f983ea24ea9c3e635f768e1` → **PASS** |
| B48 implementation | `2b7a059f592a0e01fa5c2695f176f341b31b731b` |
| B49 implementation | `bf657dd934721c37746815cc69a72b9032a7cb0e` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B48 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `inventory-identity` are **VERIFIED**. Tip at B48 IR: `bb08f9d` (edges **487** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B49 continues **TX-P5-PQM** with the next reversible PQM leaf (`rollback`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B48 **487** / B49 **489** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B48-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through inventory-identity | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through rollback; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B49-001 | Seventh reversible PQM leaf extract: `migration/rollback` → `capabilities/pqc_migration/rollback` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B47 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B48 | `bb08f9d` | **PASS** |

### B49 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B49** |
| Scope | TX-P5-PQM **seventh reversible leaf module extract**: move `migration/rollback/index.ts` SoT into `capabilities/pqc_migration/rollback.ts`; leave compatibility re-export at `migration/rollback/index.ts`. Rollback **guidance** + lab checkpoint restore only — guidance ≠ automatic restore; restore ≠ production cutover; destructive deletion of legacy material never automatic. Façade surfaces `rollbackGuidance` only (not restore crypto APIs). Same symbol identity before/after. Same reversible leaf pattern as B18–B48. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; remaining heavy-dep modules; discovery collectors/. |

Update after Independent Review of B49.

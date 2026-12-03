# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B38 tip (IR) | `9beadd9cba774ebde5d6a73cb88f8008b9c199e8` → **PASS** |
| B39 tip (IR) | `5e3e63f2009523585515e8967e6af006e44430ee` → **PASS** |
| B39 implementation | `d009bdf061adf85c42e9af80ae2125ef3426af23` |
| B40 implementation | `aaec4d7507c8ad88ad4d0ba515960cbb7aeb94e6` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B39 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` + discovery leaves through `inventory-custody` are **VERIFIED**. Tip at B39 IR: `5e3e63f` (edges **468** / Phase-0 **352**).

B40 continues **TX-P4-DISC** with the next reversible discovery leaf (`orchestrator`). Remaining RI modules with heavy `cri` deps stay deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B39 **468** / B40 **477** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B39-001 | Shared domain + façades + apps/cli + RI leaves + discovery leaves through inventory-custody | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B40 ninth discovery leaf | `IN_PROGRESS` |
| TX-B40-001 | Ninth reversible discovery leaf extract: `discovery/orchestrator` → `capabilities/discovery/orchestrator` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B38 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B39 | `5e3e63f` | **PASS** |

### B40 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B40** |
| Scope | TX-P4-DISC **ninth reversible leaf module extract**: move `discovery/orchestrator.ts` SoT into `capabilities/discovery/orchestrator.ts`; leave compatibility re-export at `discovery/orchestrator.ts`. Multi-collector local-first orchestration only — no silent upload; TLS still requires authorizeTls; private keys never collected. Same symbol identity before/after across old path / leaf / façade. Same reversible leaf pattern as B18–B39. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; remaining heavy-dep RI modules. |

Update after Independent Review of B40.

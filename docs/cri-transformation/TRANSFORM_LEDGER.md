# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B39 tip (IR) | `5e3e63f2009523585515e8967e6af006e44430ee` → **PASS** |
| B40 tip (IR) | `1c685a590fb7fa623f25fe7e034eaa707667be16` → **PASS** |
| B40 implementation | `aaec4d7507c8ad88ad4d0ba515960cbb7aeb94e6` |
| B41 implementation | _(feat commit)_ |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B40 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` + discovery leaves through `orchestrator` are **VERIFIED**. Tip at B40 IR: `1c685a5` (edges **477** / Phase-0 **352**).

B41 continues **TX-P4-DISC** with the next reversible discovery leaf (`types` — Model B inventory types only; no Model A merge). Remaining RI modules with heavy `cri` deps stay deferred. `cbom-bridge` remains deferred (capabilities→core allowlist).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B40 **477** / B41 **471** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B40-001 | Shared domain + façades + apps/cli + RI leaves + discovery leaves through orchestrator | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B41 tenth discovery leaf | `IN_PROGRESS` |
| TX-B41-001 | Tenth reversible discovery leaf extract: `discovery/types` → `capabilities/discovery/types` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B39 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B40 | `1c685a5` | **PASS** |

### B41 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B41** |
| Scope | TX-P4-DISC **tenth reversible leaf module extract**: move `discovery/types.ts` SoT into `capabilities/discovery/types.ts`; leave compatibility re-export at `discovery/types.ts`. Model B inventory types only — does **not** merge Model A estate types (ADR 0002). Capability leaves retarget to local `./types`. Same symbol/type identity before/after across old path / leaf / façade. Same reversible leaf pattern as B18–B40. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; `cbom-bridge` (capabilities→core); remaining heavy-dep RI modules. |

Update after Independent Review of B41.

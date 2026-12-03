# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B51 tip (IR) | `19197670c03483ffb04537f70c5a02f9dc1d3334` → **PASS** |
| B52 tip (IR) | `80bd6a24799b019a884ba909fece5ea47d7674f5` → **PASS** |
| B52 implementation | `ce86c2fce88aa8bcf3afbea2d84140443ecbc7e8` |
| B53 implementation | `6476daa2e1946202cf3c211fee3154bfdd379cef` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B52 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `targets` are **VERIFIED**. Tip at B52 IR: `80bd6a2` (edges **495** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B53 continues **TX-P5-PQM** with the next reversible PQM leaf (`readiness-types`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B52 **495** / B53 **496** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B52-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through targets | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through readiness-types; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B53-001 | Eleventh reversible PQM leaf extract: `migration/readiness/types` → `capabilities/pqc_migration/readiness-types` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B51 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B52 | `80bd6a2` | **PASS** |

### B53 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B53** |
| Scope | TX-P5-PQM **eleventh reversible leaf module extract**: move `migration/readiness/types.ts` SoT into `capabilities/pqc_migration/readiness-types.ts`; leave compatibility re-export at `migration/readiness/types.ts`. Readiness demo **evidence type shapes** only — types ≠ production readiness / fleet orchestration / cutover grant. `bind-assurance.ts` + `run-demo.ts` remain under `migration/readiness/`. Same type surface before/after. Same reversible leaf pattern as B18–B52. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; readiness demo runners; remaining heavy-dep modules; discovery collectors/. |

Update after Independent Review of B53.

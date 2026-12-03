# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B25 tip (IR) | `9078f7d89f61b13dbbf43daec85a2fc93113bc9c` → **PASS** |
| B26 tip (IR) | `9f906c8101fba9bc43c315707fca904565880129` → **PASS** |
| B26 implementation | `7ca43b2937d9124e3e4b4b78f94c8d41039e252b` |
| B27 implementation | `8ec46041e6dcd105ccd0f1a123bc1e6f8f4bdea1` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B26 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `cri-04-authorization` are **VERIFIED**. Tip at B26 IR: `9f906c8` (edges **440** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B26 **440** / B27 **442** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B26-001 | Shared domain + façades + apps/cli + RI leaves through cri-04-authorization | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through cri-05-authorization | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B27-001 | Tenth reversible leaf extract: `cri/cri-05-authorization` → `capabilities/ri/cri-05-authorization` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B25 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B26 | `9f906c8` | **PASS** |

### B27 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B27** |
| Scope | TX-P3-RI **tenth reversible leaf module extract**: move `cri/cri-05-authorization.ts` SoT into `capabilities/ri/cri-05-authorization.ts`; leave compatibility re-export at `cri/cri-05-authorization.ts`. Retains CRI-00 EXTERNAL_HOLD / A1 ADVANCED_NOT_COMPLETE honesty; does not authorize Phase 3 / BENCH / migration. Same function identity before/after. Same pattern as B18–B26. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen. |

Update after Independent Review of B27.

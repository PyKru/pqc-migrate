# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| origin/main (sync check) | `d5cd12f` — **Already up to date** (PRs #42/#43 already in baseline) |
| B26 tip (IR) | `9f906c8101fba9bc43c315707fca904565880129` → **PASS** |
| B27 tip (IR) | `bbf3ba7d857d9af248a22af9d1a28b0aa30bb3a2` → **PASS** |
| B27 implementation | `8ec46041e6dcd105ccd0f1a123bc1e6f8f4bdea1` |
| B28 implementation | `11780ccf360cb613842ecc66a2391e429a019eae` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B27 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `cri-05-authorization` are **VERIFIED**. Tip at B27 IR: `bbf3ba7` (edges **442** / Phase-0 **352**).

`origin/main` sync before B28: merge reported **Already up to date** (tip `d5cd12f` includes merged PRs #42/#43).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B27 **442** / B28 **444** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B27-001 | Shared domain + façades + apps/cli + RI leaves through cri-05-authorization | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through cri-00-residual-disposition | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B28-001 | Eleventh reversible leaf extract: `cri/cri-00-residual-disposition` → `capabilities/ri/cri-00-residual-disposition` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B26 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B27 | `bbf3ba7` | **PASS** |

### B28 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B28** |
| Scope | TX-P3-RI **eleventh reversible leaf module extract**: move `cri/cri-00-residual-disposition.ts` SoT into `capabilities/ri/cri-00-residual-disposition.ts`; leave compatibility re-export at `cri/cri-00-residual-disposition.ts`. Engineering disposition honesty only; organizational disposition remains incomplete / EXTERNAL_HOLD. Same function identity before/after. Same pattern as B18–B27. No dual-inventory merge, no rename, no mass moves. Holds unchanged. Preceded by origin/main sync (Already up to date). |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; fabricating org risk acceptances. |

Update after Independent Review of B28.

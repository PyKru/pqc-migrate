# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B20 tip (IR) | `5dc0e8ac698ebb6cae572156e5c22ce2b3efa7fb` → **PASS** |
| B21 tip (IR) | `d3c19f067ea6aeea5b5386e8eb6d2553264efc65` → **PASS** |
| B21 implementation | `e8f7698984c811d76a4c8215237507c10bf2e853` |
| B22 implementation | `b996fcecf4a70278500fa764308dda51008a81c8` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B21 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves (`errors`, `ids`, `operator-auth`, `broker-custody-receipt`) are **VERIFIED**. Tip at B21 IR: `d3c19f0` (edges **429** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B21 **429** / B22 **432** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B21-001 | Shared domain + façades + apps/cli + RI leaves through broker-custody | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through classification-consistency | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B22-001 | Fifth reversible leaf extract: `cri/classification-consistency` → `capabilities/ri/classification-consistency` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B20 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B21 | `d3c19f0` | **PASS** |

### B22 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B22** |
| Scope | TX-P3-RI **fifth reversible leaf module extract**: move `cri/classification-consistency.ts` SoT into `capabilities/ri/classification-consistency.ts`; leave compatibility re-export at `cri/classification-consistency.ts`. Same function identity before/after. Same pattern as B18–B21. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; inventing structure equivalences. |

Update after Independent Review of B22.

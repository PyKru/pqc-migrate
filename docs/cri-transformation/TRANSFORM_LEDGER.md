# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B21 tip (IR) | `d3c19f067ea6aeea5b5386e8eb6d2553264efc65` → **PASS** |
| B22 tip (IR) | `d45a3ac7a86aeff910da266f4f92c877b27e7e55` → **PASS** |
| B22 implementation | `b996fcecf4a70278500fa764308dda51008a81c8` |
| B23 implementation | `d2bd942a369cee8e4c9c9ca20cf56837b9cec1e1` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B22 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `classification-consistency` are **VERIFIED**. Tip at B22 IR: `d45a3ac` (edges **432** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B22 **432** / B23 **434** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B22-001 | Shared domain + façades + apps/cli + RI leaves through classification | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through controlled-pilot-acceptance | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B23-001 | Sixth reversible leaf extract: `cri/controlled-pilot-acceptance` → `capabilities/ri/controlled-pilot-acceptance` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B21 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B22 | `d45a3ac` | **PASS** |

### B23 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B23** |
| Scope | TX-P3-RI **sixth reversible leaf module extract**: move `cri/controlled-pilot-acceptance.ts` SoT into `capabilities/ri/controlled-pilot-acceptance.ts`; leave compatibility re-export at `cri/controlled-pilot-acceptance.ts`. Assessment-only (does not authorize Phase 3 / CRI-00 / BENCH). Same function identity before/after. Same pattern as B18–B22. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen. |

Update after Independent Review of B23.

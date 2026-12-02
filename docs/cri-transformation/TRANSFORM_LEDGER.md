# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B22 tip (IR) | `d45a3ac7a86aeff910da266f4f92c877b27e7e55` → **PASS** |
| B23 tip (IR) | `60f6672fec72de66ba5f484994fc569ce519223c` → **PASS** |
| B23 implementation | `d2bd942a369cee8e4c9c9ca20cf56837b9cec1e1` |
| B24 implementation | `1233c80d7372c03d1eaea370857d30f4097d9af0` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B23 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `controlled-pilot-acceptance` are **VERIFIED**. Tip at B23 IR: `60f6672` (edges **434** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B23 **434** / B24 **436** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B23-001 | Shared domain + façades + apps/cli + RI leaves through controlled-pilot | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through eng17-ir-limitations | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B24-001 | Seventh reversible leaf extract: `cri/eng17-ir-limitations` → `capabilities/ri/eng17-ir-limitations` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B22 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B23 | `60f6672` | **PASS** |

### B24 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B24** |
| Scope | TX-P3-RI **seventh reversible leaf module extract**: move `cri/eng17-ir-limitations.ts` SoT into `capabilities/ri/eng17-ir-limitations.ts`; leave compatibility re-export at `cri/eng17-ir-limitations.ts`. Sibling import of B23 `controlled-pilot-acceptance` leaf retained. Assessment-only (does not authorize Phase 3 / BENCH / ingest / scale). Same function identity before/after. Same pattern as B18–B23. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen. |

Update after Independent Review of B24.

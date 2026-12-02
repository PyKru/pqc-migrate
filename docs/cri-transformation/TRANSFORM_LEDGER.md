# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B23 tip (IR) | `60f6672fec72de66ba5f484994fc569ce519223c` → **PASS** |
| B24 tip (IR) | `08ae1ace46f19ba8f6b39390d41889b62e070f39` → **PASS** |
| B24 implementation | `1233c80d7372c03d1eaea370857d30f4097d9af0` |
| B25 implementation | `c01b609ab439a7cf46c1fb924ebee4a2205a3fc9` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B24 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `eng17-ir-limitations` are **VERIFIED**. Tip at B24 IR: `08ae1ac` (edges **436** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B24 **436** / B25 **438** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B24-001 | Shared domain + façades + apps/cli + RI leaves through eng17-ir-limitations | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through cri-03-authorization | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B25-001 | Eighth reversible leaf extract: `cri/cri-03-authorization` → `capabilities/ri/cri-03-authorization` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B23 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B24 | `08ae1ac` | **PASS** |

### B25 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B25** |
| Scope | TX-P3-RI **eighth reversible leaf module extract**: move `cri/cri-03-authorization.ts` SoT into `capabilities/ri/cri-03-authorization.ts`; leave compatibility re-export at `cri/cri-03-authorization.ts`. Retains CRI-00 EXTERNAL_HOLD / A1 ADVANCED_NOT_COMPLETE honesty; does not authorize CRI-04/05 or Phase 3. Same function identity before/after. Same pattern as B18–B24. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen. |

Update after Independent Review of B25.

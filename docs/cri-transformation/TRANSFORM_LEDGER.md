# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B31 tip (IR) | `b2cb23846eaac26e4cece85b6d0eb8dc31a1560d` → **PASS** |
| B32 tip (IR) | `ea33c52453830ea75815bf511b57f4b61250002d` → **PASS** |
| B32 implementation | `38746ad9c4c08822e9c03117525dc96d1b345a7b` |
| B33 implementation | `580618563668f05f57d0a639c6ad277e0a494584` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B32 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` + first discovery leaf (`safe-fs`) are **VERIFIED**. Tip at B32 IR: `ea33c52` (edges **451** / Phase-0 **352**).

B33 continues **TX-P4-DISC** with the next reversible discovery leaf (`confidence`). Remaining RI modules with heavy `cri` deps stay deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B32 **451** / B33 **454** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B32-001 | Shared domain + façades + apps/cli + RI leaves + discovery safe-fs leaf | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B33 second discovery leaf | `IN_PROGRESS` |
| TX-B33-001 | Second reversible discovery leaf extract: `discovery/confidence` → `capabilities/discovery/confidence` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B31 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B32 | `ea33c52` | **PASS** |

### B33 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B33** |
| Scope | TX-P4-DISC **second reversible leaf module extract**: move `discovery/confidence.ts` SoT into `capabilities/discovery/confidence.ts`; leave compatibility re-export at `discovery/confidence.ts`. ADV-DISC-007 ordinal evidence-band calibration (not calibrated probability / risk score). Same symbol identity before/after across old path / leaf / façade. Same reversible leaf pattern as B18–B32. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; remaining heavy-dep RI modules. |

Update after Independent Review of B33.

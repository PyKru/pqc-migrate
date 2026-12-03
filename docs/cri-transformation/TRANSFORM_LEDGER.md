# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B48 tip (IR) | `bb08f9d7b4d37d427f983ea24ea9c3e635f768e1` → **PASS** |
| B49 tip (IR) | `8afdd51cf8ee7a74ec2fd7d80657f14ea6d91ead` → **PASS** |
| B49 implementation | `bf657dd934721c37746815cc69a72b9032a7cb0e` |
| B50 implementation | `6b18f6c3e19c6e1cbff98e78eca85fd7fe6a8eea` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B49 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `rollback` are **VERIFIED**. Tip at B49 IR: `8afdd51` (edges **489** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B50 continues **TX-P5-PQM** with the next reversible PQM leaf (`validation`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B49 **489** / B50 **490** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B49-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through rollback | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B50-001 | Eighth reversible PQM leaf extract: `migration/validation` → `capabilities/pqc_migration/validation` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B48 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B49 | `8afdd51` | **PASS** |

### B50 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B50** |
| Scope | TX-P5-PQM **eighth reversible leaf module extract**: move `migration/validation/index.ts` SoT into `capabilities/pqc_migration/validation.ts`; leave compatibility re-export at `migration/validation/index.ts`. Lab/interop `roundTripProof` only — proof ≠ production cutover / migrate authorization. `migration/validation/suite.ts` remains under migration (not this leaf). Same symbol identity before/after. Same reversible leaf pattern as B18–B49. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; validation suite extract; remaining heavy-dep modules; discovery collectors/. |

Update after Independent Review of B50.

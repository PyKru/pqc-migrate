# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B41 tip (IR) | `cdefc745287b53257363da4e783472ed1e3b81fa` → **PASS_WITH_LIMITATIONS** (L-TX-B41-01 closed) |
| B41 implementation | `4a4a1771c91b279ef37490fb66754318a92b063b` |
| B42 tip (IR) | `440788bf2ee114e98f9363fea2a2fcf4682787fb` → **PASS** |
| B42 implementation | `2784e04efa7943b195d8277c7d6b65e0ab15f8b2` |
| B43 implementation | `815d9fcbe2871e4735244c4dec16754b439518b3` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B42 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` are **VERIFIED**. Tip at B42 IR: `440788b` (edges **472** / Phase-0 **352**). **L-TX-B41-01 closed** (B41 impl SHA pinned).

B43 opens **TX-P5-PQM** reversible leaves with the first clean PQM leaf (`assessment`). Remaining discovery collectors / inventory-identity shim stay available; heavy-dep RI stays deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** — B41 implementation SHA `4a4a177…` pinned; verified on B42 tip / this ledger |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B42 **472** / B43 **474** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B42-001 | Shared domain + façades + apps/cli + RI + discovery leaves through cbom-bridge | `VERIFIED` |
| TX-B41-001 | types leaf; PASS_WITH_LIMITATIONS; L-TX-B41-01 **CLOSED** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM/Assurance/Resilience façades + apps/cli; B43 first PQM leaf | `IN_PROGRESS` |
| TX-B43-001 | First reversible PQM leaf extract: `migration/assessment` → `capabilities/pqc_migration/assessment` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B41 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B42 | `440788b` | **PASS** (L-TX-B41-01 closed) |

### B43 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B43** |
| Scope | TX-P5-PQM **first reversible leaf module extract**: move `migration/assessment/index.ts` SoT into `capabilities/pqc_migration/assessment.ts`; leave compatibility re-export at `migration/assessment/index.ts`. Assessment / risk-posture scoring only — assessment ≠ execution ≠ production cutover; posture is operator-selected (not a claim RSA is classically broken). Intentional `migration→capabilities` allowlist for strangler compat. Same symbol identity before/after. Same reversible leaf pattern as B18–B42. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; collectors/ mass extract; remaining heavy-dep RI modules. |

Update after Independent Review of B43.

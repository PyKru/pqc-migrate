# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B50 tip (IR) | `8c1fa0645a7a4b10fde8c4fb592811c3c24ce125` → **PASS** |
| B51 tip (IR) | `19197670c03483ffb04537f70c5a02f9dc1d3334` → **PASS** |
| B51 implementation | `5f5dc1de3d441d3f7d53e9d7ce0100fc4143f9e2` |
| B52 implementation | `ce86c2fce88aa8bcf3afbea2d84140443ecbc7e8` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B51 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `recovery` are **VERIFIED**. Tip at B51 IR: `1919767` (edges **493** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B52 continues **TX-P5-PQM** with the next reversible PQM leaf (`targets`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B51 **493** / B52 **495** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B51-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through recovery | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through targets; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B52-001 | Tenth reversible PQM leaf extract: `migration/workflows/targets` → `capabilities/pqc_migration/targets` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B50 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B51 | `1919767` | **PASS** |

### B52 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B52** |
| Scope | TX-P5-PQM **tenth reversible leaf module extract**: move `migration/workflows/targets.ts` SoT into `capabilities/pqc_migration/targets.ts`; leave compatibility re-export at `migration/workflows/targets.ts`. Per-target workflow **plans** only — hybrid transition-only; never auto-replace production certificates; planning ≠ execution ≠ cutover. Composes local `./destination-profile` leaf. Same symbol identity before/after. Same reversible leaf pattern as B18–B51. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; remaining heavy-dep modules; discovery collectors/. |

Update after Independent Review of B52.

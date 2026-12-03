# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B52 tip (IR) | `80bd6a24799b019a884ba909fece5ea47d7674f5` → **PASS** |
| B53 tip (IR) | `1d53733bbfbb6b23b0d0215919d89ff28f81f0e6` → **PASS** |
| B53 implementation | `6476daa2e1946202cf3c211fee3154bfdd379cef` |
| B54 implementation | `02881df9f440c929a7fb478b400da1040b1af521` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B53 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `readiness-types` are **VERIFIED**. Tip at B53 IR: `1d53733` (edges **496** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B54 continues **TX-P5-PQM** with the next clean reversible PQM leaf (`validation-suite`). Remaining PQM modules (bind-assurance / estate / pilot / orchestration / execution) stay deferred as heavy-dep. TX-P6-ASR leaf extracts deferred until PQM clean leaves are exhausted.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B53 **496** / B54 **498** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B53-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through readiness-types | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B54-001 | Twelfth reversible PQM leaf extract: `migration/validation/suite` → `capabilities/pqc_migration/validation-suite` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B52 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B53 | `1d53733` | **PASS** |

### B54 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B54** |
| Scope | TX-P5-PQM **twelfth reversible leaf module extract**: move `migration/validation/suite.ts` SoT into `capabilities/pqc_migration/validation-suite.ts`; leave compatibility re-export at `migration/validation/suite.ts`. Lab/interop `runValidationSuite` report only — suite ≠ production cutover / migrate authorization. Composes local `./validation` leaf + core/infrastructure. Same symbol identity before/after. Same reversible leaf pattern as B18–B53. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; heavy-dep PQM modules; TX-P6-ASR leaf start; discovery collectors/. |

Update after Independent Review of B54.

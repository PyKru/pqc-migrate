# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B59 tip (IR) | `4e92002c3dd5dd219a2bd12428f9642ab704bf2f` → **PASS** |
| B60 tip (IR) | `a4121565af1d276c3524f6486f79d46e3fad9e41` → **PASS** |
| B60 implementation | `5eb44acd4274f2d0e0d9ab480002f6e08cc06c1c` |
| B61 implementation | `9aea3551f53b46e00d79241249e5e71185b60fb4` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B60 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `approval-binding` are **VERIFIED**. Tip at B60 IR: `a412156` (edges **506** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B61 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`invariants`). Remaining PQM modules (bind-assurance / estate / pilot / orchestration / execution) stay deferred as heavy-dep. Discovery collectors/ remain deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B60 **506** / B61 **507** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B60-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through approval-binding | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + errors/ids/state-machine/types/history/approval-binding/invariants leaves; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B61-001 | Seventh reversible Assurance leaf extract: `cvr/invariants` → `capabilities/assurance/invariants` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B59 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B60 | `a412156` | **PASS** |

### B61 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B61** |
| Scope | TX-P6-ASR **seventh reversible leaf module extract**: move `cvr/invariants.ts` SoT into `capabilities/assurance/invariants.ts`; leave compatibility re-export at `cvr/invariants.ts`. Aggregate invariant checks only — does not weaken evidence isolation / identity / auth, and does not rewrite assurance verdicts. Composes local `./state-machine` + `./history` + `./approval-binding` + `./errors` + `./types`. Same symbol identity before/after. Same reversible leaf pattern as B18–B60. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR leaves (store/service/identity/evidence-broker/etc.). |

Update after Independent Review of B61.

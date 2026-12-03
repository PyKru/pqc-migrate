# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B56 tip (IR) | `85d5df174bab25092679bc094d531c4f32060b51` → **PASS** |
| B57 tip (IR) | `44a59ff4e5e9f7d2e17676076947b886946fb581` → **PASS** |
| B57 implementation | `a3ddd51360d2433341828a136dd83e03c74e1e45` |
| B58 implementation | `c55d3e3ccc8b9eb3bd7a96884c91ea783cad823b` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B57 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `state-machine` are **VERIFIED**. Tip at B57 IR: `44a59ff` (edges **503** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B58 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`types`). Remaining PQM modules (bind-assurance / estate / pilot / orchestration / execution) stay deferred as heavy-dep. Discovery collectors/ remain deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B57 **503** / B58 **504** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B57-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through state-machine | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + errors/ids/state-machine/types leaves; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B58-001 | Fourth reversible Assurance leaf extract: `cvr/types` → `capabilities/assurance/types` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B56 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B57 | `44a59ff` | **PASS** |

### B58 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B58** |
| Scope | TX-P6-ASR **fourth reversible leaf module extract**: move `cvr/types.ts` SoT into `capabilities/assurance/types.ts`; leave compatibility re-export at `cvr/types.ts`. Durable domain model type shapes + schema version constants only — does not weaken evidence isolation / identity / auth, and does not rewrite assurance verdicts. Retargets local state-machine leaf to `./types`. Same symbol identity before/after. Same reversible leaf pattern as B18–B57. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR leaves (history/approval-binding/invariants/etc.). |

Update after Independent Review of B58.

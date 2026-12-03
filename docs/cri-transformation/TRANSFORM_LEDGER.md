# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B55 tip (IR) | `1aac0161c66628aeb2747dfe42228d54ac37d9e1` → **PASS** |
| B56 tip (IR) | `85d5df174bab25092679bc094d531c4f32060b51` → **PASS** |
| B56 implementation | `0c390bc2a87d1c3fe4612ec47d2624204687d143` |
| B57 implementation | `a3ddd51360d2433341828a136dd83e03c74e1e45` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B56 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `ids` are **VERIFIED**. Tip at B56 IR: `85d5df1` (edges **502** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B57 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`state-machine`). Remaining PQM modules (bind-assurance / estate / pilot / orchestration / execution) stay deferred as heavy-dep. Discovery collectors/ remain deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B56 **502** / B57 **503** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B56-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through ids | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + errors/ids/state-machine leaves; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B57-001 | Third reversible Assurance leaf extract: `cvr/state-machine` → `capabilities/assurance/state-machine` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B55 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B56 | `85d5df1` | **PASS** |

### B57 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B57** |
| Scope | TX-P6-ASR **third reversible leaf module extract**: move `cvr/state-machine.ts` SoT into `capabilities/assurance/state-machine.ts`; leave compatibility re-export at `cvr/state-machine.ts`. Transition guards only — does not weaken evidence isolation / identity / auth, and does not rewrite assurance verdicts. Same symbol identity before/after. Same reversible leaf pattern as B18–B56. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR leaves (types/invariants/etc.). |

Update after Independent Review of B57.

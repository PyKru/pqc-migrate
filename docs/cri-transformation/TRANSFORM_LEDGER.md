# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B53 tip (IR) | `1d53733bbfbb6b23b0d0215919d89ff28f81f0e6` → **PASS** |
| B54 tip (IR) | `774e56d3484491b285d88666e2e7bf2ef6a0cd04` → **PASS** |
| B54 implementation | `02881df9f440c929a7fb478b400da1040b1af521` |
| B55 implementation | `4dd88926d90c75b42ab557a98dc6583b635760be` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B54 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` are **VERIFIED**. Tip at B54 IR: `774e56d` (edges **498** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B55 starts **TX-P6-ASR** with the first clean reversible Assurance leaf (`errors`). Remaining PQM modules (bind-assurance / estate / pilot / orchestration / execution) stay deferred as heavy-dep. Discovery collectors/ remain deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B54 **498** / B55 **500** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B54-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through validation-suite | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + first errors leaf; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B55-001 | First reversible Assurance leaf extract: `cvr/errors` → `capabilities/assurance/errors` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B53 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B54 | `774e56d` | **PASS** |

### B55 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B55** |
| Scope | TX-P6-ASR **first reversible leaf module extract**: move `cvr/errors.ts` SoT into `capabilities/assurance/errors.ts`; leave compatibility re-export at `cvr/errors.ts`. Error taxonomy only — does not weaken evidence isolation / identity / auth, and does not rewrite assurance verdicts. Same symbol identity before/after. Same reversible leaf pattern as B18–B54. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR leaves (ids/state-machine/etc.). |

Update after Independent Review of B55.

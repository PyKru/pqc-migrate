# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B60 tip (IR) | `a4121565af1d276c3524f6486f79d46e3fad9e41` → **PASS** |
| B61 tip (IR) | `dd189fc6f5b16158c3bde7de92d269df031329f0` → **PASS** |
| B61 implementation | `9aea3551f53b46e00d79241249e5e71185b60fb4` |
| B62 implementation | `62ee8c8026eab15032a0952e730c79dc0a8b327e` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B61 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `invariants` are **VERIFIED**. Tip at B61 IR: `dd189fc` (edges **507** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B62 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`store`). Remaining PQM modules (bind-assurance / estate / pilot / orchestration / execution) stay deferred as heavy-dep. Discovery collectors/ remain deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B61 **507** / B62 **509** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B61-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through invariants | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + errors/ids/state-machine/types/history/approval-binding/invariants/store leaves; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B62-001 | Eighth reversible Assurance leaf extract: `cvr/store` → `capabilities/assurance/store` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 store leaf (SoT uses allowlisted `capabilities→migration`) | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B60 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B61 | `dd189fc` | **PASS** |

### B62 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B62** |
| Scope | TX-P6-ASR **eighth reversible leaf module extract**: move `cvr/store.ts` SoT into `capabilities/assurance/store.ts`; leave compatibility re-export at `cvr/store.ts`. Durable case persistence / lock / invariant enforcement only — does not weaken evidence isolation / identity / auth, and does not rewrite assurance verdicts. Composes local Assurance leaves + `migration/assurance` path/lock helpers (`capabilities→migration` already allowlisted). Clears former `cvr→migration` (TX-DEP-006). Same symbol identity before/after. Same reversible leaf pattern as B18–B61. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR leaves (service/identity/evidence-broker/phase-3-* etc.). |

Update after Independent Review of B62.

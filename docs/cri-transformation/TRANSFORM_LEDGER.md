# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B61 tip (IR) | `dd189fc6f5b16158c3bde7de92d269df031329f0` → **PASS** |
| B62 tip (IR) | `1ec7e3dd299d5d43fdcf391890959bd8f70bf48d` → **PASS** |
| B62 implementation | `62ee8c8026eab15032a0952e730c79dc0a8b327e` |
| B63 implementation | `ede2d3440e2009735aff1ec9d0c14fc05d2fabd1` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B62 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `store` are **VERIFIED**. Tip at B62 IR: `1ec7e3d` (edges **509** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED** (`cvr→migration` = 0).

B63 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`service`). Remaining PQM modules (bind-assurance / estate / pilot / orchestration / execution) stay deferred as heavy-dep. Discovery collectors/ remain deferred. Further ASR packages (`identity/`, `evidence-broker/`, phase-3-*) stay deferred after B63 IR.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B62 **509** / B63 **511** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B62-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through store | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + errors/ids/state-machine/types/history/approval-binding/invariants/store/service leaves; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B63-001 | Ninth reversible Assurance leaf extract: `cvr/service` → `capabilities/assurance/service` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 store leaf — **CLOSED** (confirmed B62 IR) | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B61 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B62 | `1ec7e3d` | **PASS** |

### B63 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B63** |
| Scope | TX-P6-ASR **ninth reversible leaf module extract**: move `cvr/service.ts` SoT into `capabilities/assurance/service.ts`; leave compatibility re-export at `cvr/service.ts`. Durable domain lifecycle only — does not weaken evidence isolation / identity / auth, and does not rewrite assurance verdicts. Composes local Assurance leaves only (`./ids`/`./history`/`./state-machine`/`./invariants`/`./approval-binding`/`./store`/`./errors`/`./types`). Same symbol identity before/after. Same reversible leaf pattern as B18–B62. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR packages (`identity/`, `evidence-broker/`, phase-3-*). |

Update after Independent Review of B63.

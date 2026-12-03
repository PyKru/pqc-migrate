# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B57 tip (IR) | `44a59ff4e5e9f7d2e17676076947b886946fb581` → **PASS** |
| B58 tip (IR) | `50e20a7cea8e6693a3e4192a8c0bc0d019f89461` → **PASS** |
| B58 implementation | `c55d3e3ccc8b9eb3bd7a96884c91ea783cad823b` |
| B59 implementation | `083130cc5ba6739b4355e95e95f589e474a3ddc1` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B58 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `types` are **VERIFIED**. Tip at B58 IR: `50e20a7` (edges **504** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B59 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`history`). Remaining PQM modules (bind-assurance / estate / pilot / orchestration / execution) stay deferred as heavy-dep. Discovery collectors/ remain deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B58 **504** / B59 **505** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B58-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through types | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + errors/ids/state-machine/types/history leaves; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B59-001 | Fifth reversible Assurance leaf extract: `cvr/history` → `capabilities/assurance/history` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B57 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B58 | `50e20a7` | **PASS** |

### B59 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B59** |
| Scope | TX-P6-ASR **fifth reversible leaf module extract**: move `cvr/history.ts` SoT into `capabilities/assurance/history.ts`; leave compatibility re-export at `cvr/history.ts`. Append-only hash-chain helpers only — does not weaken evidence isolation / identity / auth, and does not rewrite assurance verdicts. Composes local `./ids` + `./types`. Same symbol identity before/after. Same reversible leaf pattern as B18–B58. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR leaves (approval-binding/invariants/etc.). |

Update after Independent Review of B59.

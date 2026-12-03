# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B63 tip (IR) | `5552b319e040adc0b7eeef9d4701d2063b7afe5a` → **PASS** |
| B64 tip (IR) | `dc4405db55ef7b1b7ea4346229ee10aaafd7c00b` → **PASS** |
| B64 implementation | `ca1983a3179f1822252cd902ed7afed24af9d39a` |
| B65 implementation | `ee3da432d4341cbb03e74f69384806c7f2a677e5` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B64 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `phase-3-kickoff-gate` are **VERIFIED**. Tip at B64 IR: `dc4405d` (edges **513** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**.

B65 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`phase-3-residual-disposition` — composes local kickoff-gate). Remaining ASR: `phase-3-authorization` (composes residual+kickoff), `identity/`, `evidence-broker/` (multi-file). Remaining PQM heavy-dep modules and discovery collectors/ stay deferred. TX-P7-RES leaf extracts remain available after ASR clean leaves are exhausted.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B64 **513** / B65 **515** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B64-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through phase-3-kickoff-gate | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + leaves through phase-3-residual-disposition; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B65-001 | Eleventh reversible Assurance leaf extract: `cvr/phase-3-residual-disposition` → `capabilities/assurance/phase-3-residual-disposition` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B63 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B64 | `dc4405d` | **PASS** |

### B65 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B65** |
| Scope | TX-P6-ASR **eleventh reversible leaf module extract**: move `cvr/phase-3-residual-disposition.ts` SoT into `capabilities/assurance/phase-3-residual-disposition.ts`; leave compatibility re-export at `cvr/phase-3-residual-disposition.ts`. Residual honesty / retention lock only — does **not** authorize Phase 3 product work, reopen holds, weaken evidence isolation / identity / auth, rewrite assurance verdicts, invent ACCEPTED_RISK owners, or emit `PHASE_3_AUTHORIZED`. Composes local `./phase-3-kickoff-gate`. Same symbol identity before/after. Same reversible leaf pattern as B18–B64. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR (`phase-3-authorization`, `identity/`, `evidence-broker/`); TX-P7-RES leaf extracts. |

Update after Independent Review of B65.

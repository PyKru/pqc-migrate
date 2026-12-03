# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B62 tip (IR) | `1ec7e3dd299d5d43fdcf391890959bd8f70bf48d` → **PASS** |
| B63 tip (IR) | `5552b319e040adc0b7eeef9d4701d2063b7afe5a` → **PASS** |
| B63 implementation | `ede2d3440e2009735aff1ec9d0c14fc05d2fabd1` |
| B64 implementation | `ca1983a3179f1822252cd902ed7afed24af9d39a` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B63 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `service` are **VERIFIED**. Tip at B63 IR: `5552b31` (edges **511** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**.

B64 continues **TX-P6-ASR** with the next clean reversible Assurance leaf (`phase-3-kickoff-gate` — zero cross-package deps). Remaining ASR packages (`identity/`, `evidence-broker/`, residual-disposition, authorization) stay deferred for follow-on leaves. Remaining PQM heavy-dep modules and discovery collectors/ stay deferred. TX-P7-RES leaf extracts remain available after ASR clean leaves are exhausted.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B63 **511** / B64 **513** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B63-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through service | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through validation-suite; Assurance façade + leaves through phase-3-kickoff-gate; Resilience + apps/cli | `IN_PROGRESS` |
| TX-B64-001 | Tenth reversible Assurance leaf extract: `cvr/phase-3-kickoff-gate` → `capabilities/assurance/phase-3-kickoff-gate` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B62 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B63 | `5552b31` | **PASS** |

### B64 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B64** |
| Scope | TX-P6-ASR **tenth reversible leaf module extract**: move `cvr/phase-3-kickoff-gate.ts` SoT into `capabilities/assurance/phase-3-kickoff-gate.ts`; leave compatibility re-export at `cvr/phase-3-kickoff-gate.ts`. Kickoff readiness / gate-pack honesty only — does **not** authorize Phase 3 product implementation, reopen holds, weaken evidence isolation / identity / auth, rewrite assurance verdicts, invent ACCEPTED_RISK owners, or emit `PHASE_3_AUTHORIZED`. Zero cross-package deps (node builtins only). Same symbol identity before/after. Same reversible leaf pattern as B18–B63. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; further ASR packages (`identity/`, `evidence-broker/`, residual-disposition, authorization); TX-P7-RES leaf extracts. |

Update after Independent Review of B64.

# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B66 tip (IR) | `773d746547b0858f8a01b7142a7c0c728b60e35e` → **PASS** |
| B67 tip (IR) | `2242c07e1398cca88ee76e1439f77177b5c3e3fd` → **PASS** |
| B67 implementation | `f6dd856c43c102c05882390739855baa2016ff9a` |
| B68 implementation | `93dfdfaae46ea0fa49215d7302ebb983057d25ae` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B67 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `phase-3-authorization` + Resilience maturity leaf are **VERIFIED**. Tip at B67 IR: `2242c07` (edges **516** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**.

B68 continues **TX-P7-RES** with the next reversible Resilience leaf (`risk-engine` — engines Risk Assessment Engine façade). Shared `risk-posture` remains shared-domain SoT. Multi-file ASR packages (`identity/`, `evidence-broker/`) stay deferred. Remaining PQM heavy-dep modules and discovery collectors/ stay deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B67 **516** / B68 **516** (net 0) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B67-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance + Resilience maturity | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite; Assurance façade + leaves through phase-3-authorization | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine leaves | `IN_PROGRESS` |
| TX-B68-001 | Second reversible Resilience leaf extract: `engines/risk/index` → `capabilities/resilience_posture/risk-engine` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B66 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B67 | `2242c07` | **PASS** |

### B68 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B68** |
| Scope | TX-P7-RES **second reversible leaf module extract**: move `engines/risk/index.ts` SoT into `capabilities/resilience_posture/risk-engine.ts`; leave compatibility re-export at `engines/risk/index.ts`. Curated Risk Assessment Engine façade (estate assessment surface over PQM `migration/assessment` SoT + local B67 maturity) only — never equate with quantum security or NIST / product certification; does not reopen holds or authorize production cutover. Same symbol identity before/after. Same reversible leaf pattern as B18–B67. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; multi-file ASR packages; moving shared `risk-posture` SoT out of shared/. |

Update after Independent Review of B68.

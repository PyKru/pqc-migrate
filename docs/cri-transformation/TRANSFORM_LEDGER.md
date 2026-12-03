# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B65 tip (IR) | `49bca34bbf765b4e9aeeee8b9c4fff98ac24dd2f` → **PASS** |
| B66 tip (IR) | `773d746547b0858f8a01b7142a7c0c728b60e35e` → **PASS** |
| B66 implementation | `c4d24ddfea81cb3bc10b106df31834bad075475d` |
| B67 implementation | `f6dd856c43c102c05882390739855baa2016ff9a` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B66 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `phase-3-authorization` are **VERIFIED**. Tip at B66 IR: `773d746` (edges **516** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**.

B67 starts **TX-P7-RES** leaf extracts: first clean reversible Resilience leaf (`maturity`). ASR top-level clean single-file leaves are exhausted; remaining ASR packages (`identity/`, `evidence-broker/`) stay deferred as multi-file. Remaining PQM heavy-dep modules and discovery collectors/ stay deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B66 **516** / B67 **516** (net 0) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B66-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through phase-3-authorization | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite; Assurance façade + leaves through phase-3-authorization | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + first maturity leaf | `IN_PROGRESS` |
| TX-B67-001 | First reversible Resilience leaf extract: `engines/risk/maturity` → `capabilities/resilience_posture/maturity` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B65 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B66 | `773d746` | **PASS** |

### B67 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B67** |
| Scope | TX-P7-RES **first reversible leaf module extract**: move `engines/risk/maturity.ts` SoT into `capabilities/resilience_posture/maturity.ts`; leave compatibility re-export at `engines/risk/maturity.ts`. Proposed readiness maturity bands only — never equate with quantum security or NIST / product certification; does not reopen holds or authorize production cutover. Type-deps on migration discovery/assessment + core policy-engine (paths unchanged at same package depth). Same symbol identity before/after. Same reversible leaf pattern as B18–B66. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; heavy-dep PQM modules; discovery collectors/; multi-file ASR packages (`identity/`, `evidence-broker/`); further RES leaves (risk-posture shared SoT remains in shared/). |

Update after Independent Review of B67.

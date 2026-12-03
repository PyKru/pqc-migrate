# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B72 tip (IR) | `bfd63b2cfd4d51a4350e9bcd66fbb9f5809a928e` → **PASS** |
| B73 tip (IR) | `ae7064e14fa690c7afb7af064d5422a1c91a9c41` → **PASS** |
| B73 implementation | `bbddaa6471bd3cdc53e3ccc726a528edd2438bb2` |
| B74 implementation | `95e7bab4738985d160ce2f769ba1b30af844833a` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B73 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `phase-3-authorization` + Resilience maturity + risk-engine + multi-file ASR (`organizational-exposure`, `evidence-broker`, `identity`, `exposure`) are **VERIFIED**. Tip at B73 IR: `ae7064e` (edges **550** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**. TX-P7-RES clean reversible leaves remain exhausted.

B74 completes deferred multi-file **TX-P6-ASR** with the last package (`research/`). Heavy-dep PQM and discovery collectors/ stay deferred. Shared `risk-posture` remains shared-domain SoT.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B73 **550** / B74 **560** (+10) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B73-001 | Shared domain + façades + apps/cli + RI + discovery + PQM + Assurance through exposure + Resilience; B69 RES exhaustion status | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite; Assurance façade + leaves + B70–B74 multi-file directory extracts | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine; **clean reversible leaves exhausted** (shared risk-posture stays shared SoT) | `VERIFIED_WITH_LIMITATIONS` |
| TX-B74-001 | Last deferred multi-file ASR directory extract: `cvr/research/` → `capabilities/assurance/research/` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B72 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B73 | `ae7064e` | **PASS** |

### B74 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B74** |
| Scope | TX-P6-ASR **last deferred multi-file directory extract**: move `cvr/research/` SoT into `capabilities/assurance/research/`; leave compatibility barrel + deep-path re-exports at `cvr/research/`. Research intelligence (ingest / integrity / extract / normalize / assess / scope / pipeline / demo) only — does not weaken evidence isolation / identity / auth, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 product scope. Prior leaves retarget local `../research/` imports. Same symbol identity before/after. Cohesive directory extract — **not** a mass move. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; heavy-dep PQM; discovery collectors/; shared `risk-posture` relocation. |

Update after Independent Review of B74.

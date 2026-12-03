# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B73 tip (IR) | `ae7064e14fa690c7afb7af064d5422a1c91a9c41` → **PASS** |
| B74 tip (IR) | `408d0d4f8bef48d07039129f1b57768e0c57f245` → **PASS** |
| B74 implementation | `95e7bab4738985d160ce2f769ba1b30af844833a` |
| B75 implementation | `7784f1cda697b1e3a7341bc3ca15a3ef6c393b90` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B74 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation-suite` + Assurance leaves through `research` (B70–B74 multi-file directory extracts) + Resilience maturity + risk-engine are **VERIFIED**. Tip at B74 IR: `408d0d4` (edges **560** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**. **TX-DEP-006** remains **CLOSED**. TX-P7-RES clean reversible leaves remain exhausted. Deferred multi-file ASR packages exhausted.

B75 begins authorized isolatable heavy-dep **TX-P5-PQM** with the smallest safely reversible candidate (`pilot/` — 120-line single file). Remaining heavy-dep: bind-assurance / estate / orchestration / execution. Shared `risk-posture` remains shared-domain SoT. Discovery collectors/ stay deferred.

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B74 **560** / B75 **564** (+4) | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B74-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through validation-suite + Assurance through research + Resilience; B69 RES exhaustion; B70–B74 multi-file ASR | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P6-ASR | PQM leaves through validation-suite + B75 heavy-dep pilot; Assurance façade + leaves + B70–B74 multi-file directory extracts (exhausted) | `IN_PROGRESS` |
| TX-P7-RES | Resilience façade + maturity + risk-engine; **clean reversible leaves exhausted** (shared risk-posture stays shared SoT) | `VERIFIED_WITH_LIMITATIONS` |
| TX-B75-001 | First isolatable heavy-dep PQM leaf: `migration/pilot/validate.ts` → `capabilities/pqc_migration/pilot.ts` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-006 | `cvr→migration` cleared by B62 — **CLOSED** | `CLOSED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B73 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B74 | `408d0d4` | **PASS** |

### B75 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B75** |
| Scope | TX-P5-PQM **first isolatable heavy-dep leaf**: move `migration/pilot/validate.ts` SoT into `capabilities/pqc_migration/pilot.ts`; leave compatibility re-export at old path. Smallest safely reversible among B69 ranking (bind-assurance / estate / pilot / orchestration / execution) — single 120-line file; deferred deps stay under `migration/execution` + `migration/orchestration`. Lab/pilot estate validation only — does not authorize production migrate / cutover. Same symbol identity before/after. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; inventing ACCEPTED_RISK owners; verdict rewrite / CVR weaken; remaining heavy-dep PQM (bind-assurance / estate / orchestration / execution); discovery collectors/; shared `risk-posture` relocation. |

Update after Independent Review of B75.

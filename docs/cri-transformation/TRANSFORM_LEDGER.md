# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B44 tip (IR) | `cf94ca729b862f349910ddfd0804e7279174a276` → **PASS** |
| B45 tip (IR) | `cf1a9084206ca05b1f0326db2a2105cdc23c564f` → **PASS** |
| B45 implementation | `9ef28bb2686a404df9451845e2ff6b6b7a9475da` |
| B46 implementation | `9e54fb644e0e4decbc6e1d1db60c18b24ff40e15` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B45 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `historical-playbook` are **VERIFIED**. Tip at B45 IR: `cf1a908` (edges **481** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B46 continues **TX-P5-PQM** with the next reversible PQM leaf (`planning` — MigrationPlan composition).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B45 **481** / B46 **483** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B45-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through historical-playbook | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through planning; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B46-001 | Fourth reversible PQM leaf extract: `migration/planning` → `capabilities/pqc_migration/planning` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B44 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B45 | `cf1a908` | **PASS** |

### B46 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B46** |
| Scope | TX-P5-PQM **fourth reversible leaf module extract**: move `migration/planning/index.ts` SoT into `capabilities/pqc_migration/planning.ts`; leave compatibility re-export at `migration/planning/index.ts`. MigrationPlan composition only — never executes wraps or cutover; hybrid transition-only; Wave D never auto-replaces certs; urgency rewrap does not un-leak past harvests. Uses local destination-profile / historical-playbook leaves + classifyRsaUsage for classification only. Planning ≠ execution ≠ cutover. Same symbol identity before/after. Same reversible leaf pattern as B18–B45. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; remaining heavy-dep modules. |

Update after Independent Review of B46.

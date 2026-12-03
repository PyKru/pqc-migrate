# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B49 tip (IR) | `8afdd51cf8ee7a74ec2fd7d80657f14ea6d91ead` → **PASS** |
| B50 tip (IR) | `8c1fa0645a7a4b10fde8c4fb592811c3c24ce125` → **PASS** |
| B50 implementation | `6b18f6c3e19c6e1cbff98e78eca85fd7fe6a8eea` |
| B51 implementation | `5f5dc1de3d441d3f7d53e9d7ce0100fc4143f9e2` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B50 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `validation` are **VERIFIED**. Tip at B50 IR: `8c1fa06` (edges **490** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B51 continues **TX-P5-PQM** with the next reversible PQM leaf (`recovery`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B50 **490** / B51 **493** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B50-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through validation | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through recovery; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B51-001 | Ninth reversible PQM leaf extract: `migration/recovery` → `capabilities/pqc_migration/recovery` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B49 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B50 | `8c1fa06` | **PASS** |

### B51 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B51** |
| Scope | TX-P5-PQM **ninth reversible leaf module extract**: move `migration/recovery/index.ts` SoT into `capabilities/pqc_migration/recovery.ts`; leave compatibility re-export at `migration/recovery/index.ts`. Lab recovery backup/restore drills + checkpoint verify only — recovery ≠ production cutover; never auto-delete legacy material. Composes local `./rollback` leaf + `migration/orchestration`. Façade surfaces `verifyCheckpointRestore` only (not backup/orchestrator resume APIs). Same symbol identity before/after. Same reversible leaf pattern as B18–B50. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; remaining heavy-dep modules; discovery collectors/. |

Update after Independent Review of B51.

# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B43 tip (IR) | `8f8d08384d880b5306239748806cfbc2233bc7ea` → **PASS** |
| B44 tip (IR) | `cf94ca729b862f349910ddfd0804e7279174a276` → **PASS** |
| B44 implementation | `f6cd7c4472330382c429edf0b445bccca4e1be06` |
| B45 implementation | `9ef28bb2686a404df9451845e2ff6b6b7a9475da` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B44 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `destination-profile` are **VERIFIED**. Tip at B44 IR: `cf94ca7` (edges **477** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B45 continues **TX-P5-PQM** with the next reversible PQM leaf (`historical-playbook`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B44 **477** / B45 **481** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B44-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through destination-profile | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through historical-playbook; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B45-001 | Third reversible PQM leaf extract: `migration/planning/historical-playbook` → `capabilities/pqc_migration/historical-playbook` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B43 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B44 | `cf94ca7` | **PASS** |

### B45 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B45** |
| Scope | TX-P5-PQM **third reversible leaf module extract**: move `migration/planning/historical-playbook.ts` SoT into `capabilities/pqc_migration/historical-playbook.ts`; leave compatibility re-export at `migration/planning/historical-playbook.ts`. Historical RSA break-glass / recovery honesty only — urgency rewrap does not un-leak past harvests; ML-KEM alone cannot decrypt historical RSA ciphertext; not a claim RSA-2048 is classically broken. Uses `classifyRsaUsage` from migration/execution for classification only — does not re-export execution/cutover APIs. Planning ≠ execution ≠ cutover. Same symbol identity before/after. Same reversible leaf pattern as B18–B44. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; remaining heavy-dep modules. |

Update after Independent Review of B45.

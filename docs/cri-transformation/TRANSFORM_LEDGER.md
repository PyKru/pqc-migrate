# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B42 tip (IR) | `440788bf2ee114e98f9363fea2a2fcf4682787fb` → **PASS** |
| B43 tip (IR) | `8f8d08384d880b5306239748806cfbc2233bc7ea` → **PASS** |
| B43 implementation | `815d9fcbe2871e4735244c4dec16754b439518b3` |
| B44 implementation | `f6cd7c4472330382c429edf0b445bccca4e1be06` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B43 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + first PQM leaf (`assessment`) are **VERIFIED**. Tip at B43 IR: `8f8d083` (edges **474** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B44 continues **TX-P5-PQM** with the next reversible PQM leaf (`destination-profile`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B43 **474** / B44 **477** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B43-001 | Shared domain + façades + apps/cli + RI + discovery + first PQM leaf | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through destination-profile; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B44-001 | Second reversible PQM leaf extract: `migration/planning/destination-profile` → `capabilities/pqc_migration/destination-profile` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B42 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B43 | `8f8d083` | **PASS** |

### B44 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B44** |
| Scope | TX-P5-PQM **second reversible leaf module extract**: move `migration/planning/destination-profile.ts` SoT into `capabilities/pqc_migration/destination-profile.ts`; leave compatibility re-export at `migration/planning/destination-profile.ts`. Pure-PQ destination profile / cutover-wave sequencing only — hybrid is transition-only; Wave D never auto-replaces certs; planning ≠ execution ≠ cutover; not a claim RSA-2048 is classically broken. Same symbol identity before/after. Same reversible leaf pattern as B18–B43. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; remaining heavy-dep modules. |

Update after Independent Review of B44.

# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B46 tip (IR) | `0b0d4e8517252284022307892018b9f0cc3acd8b` → **PASS** |
| B47 tip (IR) | `21f670d1c1a849644aac90e0db27887b8e2d37e9` → **PASS** |
| B47 implementation | `79129cf38f6191dcda9d899b17aab1f307a4aebc` |
| B48 implementation | `2b7a059f592a0e01fa5c2695f176f341b31b731b` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B47 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `dependency-map` are **VERIFIED**. Tip at B47 IR: `21f670d` (edges **487** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B48 continues **TX-P5-PQM** with the next reversible PQM leaf (`inventory-identity`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B47 **487** / B48 **487** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B47-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through dependency-map | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through inventory-identity; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B48-001 | Sixth reversible PQM leaf extract: `migration/discovery/inventory-identity` → `capabilities/pqc_migration/inventory-identity` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B46 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B47 | `21f670d` | **PASS** |

### B48 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B48** |
| Scope | TX-P5-PQM **sixth reversible leaf module extract**: move `migration/discovery/inventory-identity.ts` SoT into `capabilities/pqc_migration/inventory-identity.ts`; leave compatibility re-export at `migration/discovery/inventory-identity.ts`. Model A inventory identity labels only — no Model B merge (ADR 0002). Model B helpers re-exported solely so `refuseCrossModelMerge` can compare across façades. Same symbol identity before/after. Same reversible leaf pattern as B18–B47. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; remaining heavy-dep modules; discovery collectors/. |

Update after Independent Review of B48.

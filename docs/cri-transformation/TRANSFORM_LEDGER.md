# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B45 tip (IR) | `cf1a9084206ca05b1f0326db2a2105cdc23c564f` → **PASS** |
| B46 tip (IR) | `0b0d4e8517252284022307892018b9f0cc3acd8b` → **PASS** |
| B46 implementation | `9e54fb644e0e4decbc6e1d1db60c18b24ff40e15` |
| B47 implementation | `79129cf38f6191dcda9d899b17aab1f307a4aebc` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B46 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves + discovery leaves through `cbom-bridge` + PQM leaves through `planning` are **VERIFIED**. Tip at B46 IR: `0b0d4e8` (edges **483** / Phase-0 **352**). L-TX-B41-01 remains **CLOSED**.

B47 continues **TX-P5-PQM** with the next reversible PQM leaf (`dependency-map`).

### Limitations

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **CLOSED** |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B46 **483** / B47 **487** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B46-001 | Shared domain + façades + apps/cli + RI + discovery + PQM through planning | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC | Discovery façade + leaves through cbom-bridge; collectors remain | `IN_PROGRESS` |
| TX-P5-PQM … TX-P8-APP | PQM leaves through dependency-map; Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B47-001 | Fifth reversible PQM leaf extract: `migration/planning/dependency-map` → `capabilities/pqc_migration/dependency-map` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B45 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B46 | `0b0d4e8` | **PASS** |

### B47 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B47** |
| Scope | TX-P5-PQM **fifth reversible leaf module extract**: move `migration/planning/dependency-map.ts` SoT into `capabilities/pqc_migration/dependency-map.ts`; leave compatibility re-export at `migration/planning/dependency-map.ts`. Dependency-map / sequencing reports only — hybrid transition-only; cert/TLS never auto-replaced; urgency rewrap does not un-leak past harvests. Intentional `capabilities→infrastructure` allowlist for cert/TLS inventory types. Composes local planning / destination-profile / assessment leaves. Planning ≠ execution ≠ cutover. Same symbol identity before/after. Same reversible leaf pattern as B18–B46. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; execution/cutover APIs on façade; remaining heavy-dep modules. |

Update after Independent Review of B47.

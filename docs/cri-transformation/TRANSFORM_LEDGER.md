# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B29 tip (IR) | `0778a06b104f67d2ac7197a805561183b2a21f6c` → **PASS** |
| B30 tip (IR) | `de3ccda6d2aef12b0afb7a4b8dd07cb04c98fe44` → **PASS** |
| B30 implementation | `364a104efaf0a8eb87c2951e27b20bca9345afde` |
| B31 implementation | `bdb3a5e68439f5deaf5670b13867c432e1a7f3af` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B30 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `ingest-scale-authorization-gate` are **VERIFIED**. Tip at B30 IR: `de3ccda` (edges **448** / Phase-0 **352**).

Discovery façade remains boundary+index only (no discovery leaf SoT yet); B31 continues under RI while a clean EXTERNAL_HOLD leaf remains.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B30 **448** / B31 **450** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B30-001 | Shared domain + façades + apps/cli + RI leaves through ingest-scale-authorization-gate | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B31-001 | Fourteenth reversible leaf extract: `cri/external-hold-scaffolding` → `capabilities/ri/external-hold-scaffolding` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B29 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B30 | `de3ccda` | **PASS** |

### B31 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B31** |
| Scope | TX-P3-RI **fourteenth reversible leaf module extract**: move `cri/external-hold-scaffolding.ts` SoT into `capabilities/ri/external-hold-scaffolding.ts`; leave compatibility re-export at `cri/external-hold-scaffolding.ts`. Scaffolding honesty only — scaffolding complete ≠ hold resolved; does not invent owners or flip A1/hybrid/agility complete. Same function identity before/after. Same pattern as B18–B30. Discovery leaf extracts deferred while RI still has clean leaves. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD. |

Update after Independent Review of B31.

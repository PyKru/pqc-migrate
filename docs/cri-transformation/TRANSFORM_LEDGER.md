# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B27 tip (IR) | `bbf3ba7d857d9af248a22af9d1a28b0aa30bb3a2` → **PASS** |
| B28 tip (IR) | `d09c1ba203585a024d4ac4bf2043d4f0a5654b16` → **PASS** |
| B28 implementation | `11780ccf360cb613842ecc66a2391e429a019eae` |
| B29 implementation | `b7cfc80a088fa3fce6d92493cf39737b5cc5c390` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B28 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `cri-00-residual-disposition` are **VERIFIED**. Tip at B28 IR: `d09c1ba` (edges **444** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B28 **444** / B29 **446** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B28-001 | Shared domain + façades + apps/cli + RI leaves through cri-00-residual-disposition | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through cri-00-org-disposition-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B29-001 | Twelfth reversible leaf extract: `cri/cri-00-org-disposition-scaffolding` → `capabilities/ri/cri-00-org-disposition-scaffolding` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B27 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B28 | `d09c1ba` | **PASS** |

### B29 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B29** |
| Scope | TX-P3-RI **twelfth reversible leaf module extract**: move `cri/cri-00-org-disposition-scaffolding.ts` SoT into `capabilities/ri/cri-00-org-disposition-scaffolding.ts`; leave compatibility re-export at `cri/cri-00-org-disposition-scaffolding.ts`. Sibling import of B28 `cri-00-residual-disposition` leaf retained. Scaffolding only — does not invent owners / ACCEPTED_RISK or mark org disposition complete. Same function identity before/after. Same pattern as B18–B28. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; fabricating org risk acceptances. |

Update after Independent Review of B29.

# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B16 tip (IR) | `f3de2ac212af3c25e1f0f6e8e3a11c390a00feea` → **PASS** |
| B17 tip (IR) | `3b2dede9de6b606f5429497da5cb3d59184c5e69` → **PASS** |
| B17 implementation | `6e6b8a8b7d63599470184c552f459af95d4b650f` |
| B18 implementation | `50c3857c8ca33e7996366c24fda4242549938766` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B17 verified

Shared domain seeds (B01–B11) + capability façades (B12–B16) + `apps/cli` thin entry (B17) are **VERIFIED**. Tip at B17 IR: `3b2dede` (edges **421** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B17 **421** / B18 **423** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B17-001 | Shared domain + façades + apps/cli thin entry | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + B18 leaf (`errors`) | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B18-001 | First reversible leaf extract: `cri/errors` → `capabilities/ri/errors` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B16 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B17 | `3b2dede` | **PASS** |

### B18 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B18** |
| Scope | TX-P3-RI **first reversible leaf module extract**: move `cri/errors.ts` SoT into `capabilities/ri/errors.ts`; leave compatibility re-export at `cri/errors.ts`. Same class identity before/after. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; extracting additional leaves; dual-inventory merge; product rename. |

Update after Independent Review of B18.

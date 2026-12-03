# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B40 tip (IR) | `1c685a590fb7fa623f25fe7e034eaa707667be16` → **PASS** |
| B41 tip (IR) | `cdefc745287b53257363da4e783472ed1e3b81fa` → **PASS_WITH_LIMITATIONS** (L-TX-B41-01) |
| B41 implementation | `4a4a1771c91b279ef37490fb66754318a92b063b` |
| B42 implementation | `2784e04efa7943b195d8277c7d6b65e0ab15f8b2` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B41 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` + discovery leaves through `types` are **VERIFIED** (B41 **PASS_WITH_LIMITATIONS**: L-TX-B41-01 blank ledger SHA — **fixed** this batch by pinning `4a4a177…`). Tip at B41 IR: `cdefc74` (edges **471** / Phase-0 **352**).

B42 continues **TX-P4-DISC** with the next reversible discovery leaf (`cbom-bridge` — inventory→CycloneDX; intentional `capabilities→core` for CBOM interop). Remaining RI modules with heavy `cri` deps stay deferred.

### Limitation closed this batch

| Id | Disposition |
|---|---|
| **L-TX-B41-01** | **Fixed** — header now pins B41 implementation `4a4a1771c91b279ef37490fb66754318a92b063b` |

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B41 **471** / B42 **472** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B40-001 | Shared domain + façades + apps/cli + RI leaves + discovery leaves through orchestrator | `VERIFIED` |
| TX-B41-001 | Tenth discovery leaf (`types`); IR PASS_WITH_LIMITATIONS; L-TX-B41-01 fixed | `VERIFIED_WITH_LIMITATIONS` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B42 eleventh discovery leaf | `IN_PROGRESS` |
| TX-B42-001 | Eleventh reversible discovery leaf extract: `discovery/cbom-bridge` → `capabilities/discovery/cbom-bridge` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B40 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B41 | `cdefc74` | **PASS_WITH_LIMITATIONS** (L-TX-B41-01 fixed this batch) |

### B42 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B42** |
| Scope | TX-P4-DISC **eleventh reversible leaf module extract**: move `discovery/cbom-bridge.ts` SoT into `capabilities/discovery/cbom-bridge.ts`; leave compatibility re-export at `discovery/cbom-bridge.ts`. ADV-DISC-001/008 honesty retained. Intentional `capabilities→core` allowlist for CycloneDX CBOM interop types (already discovery→core). Same symbol identity (`discoveryInventoryToCbom`) before/after. Same reversible leaf pattern as B18–B41. Also fixes L-TX-B41-01 ledger pin. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; collectors/ mass extract; remaining heavy-dep RI modules. |

Update after Independent Review of B42.

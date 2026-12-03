# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B30 tip (IR) | `de3ccda6d2aef12b0afb7a4b8dd07cb04c98fe44` → **PASS** |
| B31 tip (IR) | `b2cb23846eaac26e4cece85b6d0eb8dc31a1560d` → **PASS** |
| B31 implementation | `bdb3a5e68439f5deaf5670b13867c432e1a7f3af` |
| B32 implementation | `38746ad9c4c08822e9c03117525dc96d1b345a7b` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B31 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` are **VERIFIED**. Tip at B31 IR: `b2cb238` (edges **450** / Phase-0 **352**).

Clean node-only RI leaves are exhausted for the next extract; B32 starts **TX-P4-DISC** reversible discovery leaf extracts (`safe-fs`). Remaining RI modules with heavy `cri` deps stay deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B31 **450** / B32 **451** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B31-001 | Shared domain + façades + apps/cli + RI leaves through external-hold-scaffolding | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B32 first discovery leaf | `IN_PROGRESS` |
| TX-B32-001 | First reversible discovery leaf extract: `discovery/safe-fs` → `capabilities/discovery/safe-fs` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B30 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B31 | `b2cb238` | **PASS** |

### B32 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B32** |
| Scope | TX-P4-DISC **first reversible leaf module extract**: move `discovery/safe-fs.ts` SoT into `capabilities/discovery/safe-fs.ts`; leave compatibility re-export at `discovery/safe-fs.ts`. Node-only TOCTOU-safe FS helpers. Same symbol identity before/after across old path / leaf / façade. Allowlists transitional `discovery↔capabilities` cycles opened by the compat edge. Same reversible leaf pattern as B18–B31. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; remaining heavy-dep RI modules. |

Update after Independent Review of B32.

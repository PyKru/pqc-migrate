# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B35 tip (IR) | `50ae76f6ef457b65ea0829c74e5023c54e119182` → **PASS** |
| B36 tip (IR) | `5ec59b4a5e67635a68d3c03f33c933a8f73d095b` → **PASS** |
| B36 implementation | `9437818e78bb3661c4b9c784439e3d7851e0599b` |
| B37 implementation | `5291726577355ec0af4cd995b58b47aaf9976635` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B36 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` + discovery leaves through `scope` are **VERIFIED**. Tip at B36 IR: `5ec59b4` (edges **459** / Phase-0 **352**).

B37 continues **TX-P4-DISC** with the next reversible discovery leaf (`identity`). Remaining RI modules with heavy `cri` deps stay deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B36 **459** / B37 **461** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B36-001 | Shared domain + façades + apps/cli + RI leaves + discovery leaves through scope | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B37 sixth discovery leaf | `IN_PROGRESS` |
| TX-B37-001 | Sixth reversible discovery leaf extract: `discovery/identity` → `capabilities/discovery/identity` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B35 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B36 | `5ec59b4` | **PASS** |

### B37 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B37** |
| Scope | TX-P4-DISC **sixth reversible leaf module extract**: move `discovery/identity.ts` SoT into `capabilities/discovery/identity.ts`; leave compatibility re-export at `discovery/identity.ts`. Stable asset identity / dedup helpers with E2E-EXP-02 honesty (certificate fingerprint ≠ TLS service identity). Same symbol identity before/after across old path / leaf / façade. Same reversible leaf pattern as B18–B36. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; remaining heavy-dep RI modules. |

Update after Independent Review of B37.

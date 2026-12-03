# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B33 tip (IR) | `684c46c134a23f8ef9bfb0b5bf0e4c69f24d8436` → **PASS** |
| B34 tip (IR) | `d5600ca46fad7a29cd1f04161455a2ca7285b3a5` → **PASS** |
| B34 implementation | `920fc6ffc120a7f19408ff547c9dd0fe0148135f` |
| B35 implementation | `9c34fd253126ccb75005d9b3815b610153b6eb19` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B34 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` + discovery leaves through `prioritize` are **VERIFIED**. Tip at B34 IR: `d5600ca` (edges **455** / Phase-0 **352**).

B35 continues **TX-P4-DISC** with the next reversible discovery leaf (`classify`). Remaining RI modules with heavy `cri` deps stay deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B34 **455** / B35 **456** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B34-001 | Shared domain + façades + apps/cli + RI leaves + discovery leaves through prioritize | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B35 fourth discovery leaf | `IN_PROGRESS` |
| TX-B35-001 | Fourth reversible discovery leaf extract: `discovery/classify` → `capabilities/discovery/classify` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B33 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B34 | `d5600ca` | **PASS** |

### B35 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B35** |
| Scope | TX-P4-DISC **fourth reversible leaf module extract**: move `discovery/classify.ts` SoT into `capabilities/discovery/classify.ts`; leave compatibility re-export at `discovery/classify.ts`. Quantum/algorithm classification helpers only — not a production cutover grant. Same symbol identity before/after across old path / leaf / façade. Same reversible leaf pattern as B18–B34. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; remaining heavy-dep RI modules. |

Update after Independent Review of B35.

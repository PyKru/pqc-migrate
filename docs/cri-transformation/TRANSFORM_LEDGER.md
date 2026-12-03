# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B37 tip (IR) | `48378529bf105b942c79fcc57bd4b4a62537e605` → **PASS** |
| B38 tip (IR) | `9beadd9cba774ebde5d6a73cb88f8008b9c199e8` → **PASS** |
| B38 implementation | `8254ebe12de65c1fd6a0dc2d9ddd712dae847597` |
| B39 implementation | `d009bdf061adf85c42e9af80ae2125ef3426af23` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B38 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` + discovery leaves through `tls-semantics` are **VERIFIED**. Tip at B38 IR: `9beadd9` (edges **464** / Phase-0 **352**).

B39 continues **TX-P4-DISC** with the next reversible discovery leaf (`inventory-custody`). Remaining RI modules with heavy `cri` deps stay deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B38 **464** / B39 **468** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B38-001 | Shared domain + façades + apps/cli + RI leaves + discovery leaves through tls-semantics | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B39 eighth discovery leaf | `IN_PROGRESS` |
| TX-B39-001 | Eighth reversible discovery leaf extract: `discovery/inventory-custody` → `capabilities/discovery/inventory-custody` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B37 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B38 | `9beadd9` | **PASS** |

### B39 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B39** |
| Scope | TX-P4-DISC **eighth reversible leaf module extract**: move `discovery/inventory-custody.ts` SoT into `capabilities/discovery/inventory-custody.ts`; leave compatibility re-export at `discovery/inventory-custody.ts`. INV-CUST honesty: forged contentFingerprint alone cannot authorize CONFIRMED; HMAC receipt from verified artifact bytes required. Same symbol identity before/after across old path / leaf / façade. Same reversible leaf pattern as B18–B38. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; remaining heavy-dep RI modules. |

Update after Independent Review of B39.

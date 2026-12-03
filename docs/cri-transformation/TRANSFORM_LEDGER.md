# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B36 tip (IR) | `5ec59b4a5e67635a68d3c03f33c933a8f73d095b` → **PASS** |
| B37 tip (IR) | `48378529bf105b942c79fcc57bd4b4a62537e605` → **PASS** |
| B37 implementation | `5291726577355ec0af4cd995b58b47aaf9976635` |
| B38 implementation | `8254ebe12de65c1fd6a0dc2d9ddd712dae847597` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B37 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `external-hold-scaffolding` + discovery leaves through `identity` are **VERIFIED**. Tip at B37 IR: `4837852` (edges **461** / Phase-0 **352**).

B38 continues **TX-P4-DISC** with the next reversible discovery leaf (`tls-semantics`). Remaining RI modules with heavy `cri` deps stay deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B37 **461** / B38 **464** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B37-001 | Shared domain + façades + apps/cli + RI leaves + discovery leaves through identity | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through external-hold-scaffolding | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli; B38 seventh discovery leaf | `IN_PROGRESS` |
| TX-B38-001 | Seventh reversible discovery leaf extract: `discovery/tls-semantics` → `capabilities/discovery/tls-semantics` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B36 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B37 | `4837852` | **PASS** |

### B38 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B38** |
| Scope | TX-P4-DISC **seventh reversible leaf module extract**: move `discovery/tls-semantics.ts` SoT into `capabilities/discovery/tls-semantics.ts`; leave compatibility re-export at `discovery/tls-semantics.ts`. ADV-DISC-004 / SEM-02 negotiated vs certificate field separation only — does not authorize TLS probes or production cutover. Same symbol identity before/after across old path / leaf / façade. Same reversible leaf pattern as B18–B37. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen; resolving EXTERNAL_HOLD; remaining heavy-dep RI modules. |

Update after Independent Review of B38.

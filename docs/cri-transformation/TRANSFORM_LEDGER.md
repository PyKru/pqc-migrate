# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B18 tip (IR) | `fde6d69dcd416cfdce9589f644fd722f884a4fa1` → **PASS** |
| B19 tip (IR) | `2faf54b75c1c855062c877a628d04851f113466c` → **PASS** |
| B19 implementation | `3a1b644170b149bb4f7de1dca1cf7364cfbadcc6` |
| B20 implementation | `4125cfc169f219a72f698b34d3a10a5bd9ebc714` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B19 verified

Shared domain seeds + capability façades + `apps/cli` thin entry + RI leaves (`errors`, `ids`) are **VERIFIED**. Tip at B19 IR: `2faf54b` (edges **425** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B19 **425** / B20 **427** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B19-001 | Shared domain + façades + apps/cli + errors/ids leaves | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves (`errors`, `ids`, `operator-auth`) | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B20-001 | Third reversible leaf extract: `cri/operator-auth` → `capabilities/ri/operator-auth` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B18 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B19 | `2faf54b` | **PASS** |

### B20 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B20** |
| Scope | TX-P3-RI **third reversible leaf module extract**: move `cri/operator-auth.ts` SoT into `capabilities/ri/operator-auth.ts`; leave compatibility re-export at `cri/operator-auth.ts`. Same function identity before/after. Same pattern as B18/B19. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; hold reopen. |

Update after Independent Review of B20.

# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B19 tip (IR) | `2faf54b75c1c855062c877a628d04851f113466c` → **PASS** |
| B20 tip (IR) | `5dc0e8ac698ebb6cae572156e5c22ce2b3efa7fb` → **PASS** |
| B20 implementation | `4125cfc169f219a72f698b34d3a10a5bd9ebc714` |
| B21 implementation | `e8f7698984c811d76a4c8215237507c10bf2e853` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B20 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves (`errors`, `ids`, `operator-auth`) are **VERIFIED**. Tip at B20 IR: `5dc0e8a` (edges **427** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B20 **427** / B21 **429** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B20-001 | Shared domain + façades + apps/cli + errors/ids/operator-auth leaves | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves (errors, ids, operator-auth, broker-custody-receipt) | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B21-001 | Fourth reversible leaf extract: `cri/broker-custody-receipt` → `capabilities/ri/broker-custody-receipt` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B19 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B20 | `5dc0e8a` | **PASS** |

### B21 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B21** |
| Scope | TX-P3-RI **fourth reversible leaf module extract**: move `cri/broker-custody-receipt.ts` SoT into `capabilities/ri/broker-custody-receipt.ts`; leave compatibility re-export at `cri/broker-custody-receipt.ts`. Same function identity before/after. Same pattern as B18–B20. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; hold reopen; CVR weaken. |

Update after Independent Review of B21.

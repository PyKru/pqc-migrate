# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B28 tip (IR) | `d09c1ba203585a024d4ac4bf2043d4f0a5654b16` → **PASS** |
| B29 tip (IR) | `0778a06b104f67d2ac7197a805561183b2a21f6c` → **PASS** |
| B29 implementation | `b7cfc80a088fa3fce6d92493cf39737b5cc5c390` |
| B30 implementation | `364a104efaf0a8eb87c2951e27b20bca9345afde` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/{ri,discovery,pqc_migration,assurance,resilience_posture}/` · `apps/cli/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform capability / apps slices (TX-P3-RI … TX-P8-APP) ≠ product Phase-3 hold.

---

## Milestone — B01–B29 verified

Shared domain seeds + capability façades + `apps/cli` + RI leaves through `cri-00-org-disposition-scaffolding` are **VERIFIED**. Tip at B29 IR: `0778a06` (edges **446** / Phase-0 **352**).

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B29 **446** / B30 **448** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B29-001 | Shared domain + façades + apps/cli + RI leaves through cri-00-org-disposition-scaffolding | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` façade + leaves through ingest-scale-authorization-gate | `IN_PROGRESS` |
| TX-P4-DISC … TX-P8-APP | Discovery/PQM/Assurance/Resilience façades + apps/cli | `IN_PROGRESS` |
| TX-B30-001 | Thirteenth reversible leaf extract: `cri/ingest-scale-authorization-gate` → `capabilities/ri/ingest-scale-authorization-gate` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B28 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B29 | `0778a06` | **PASS** |

### B30 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B30** |
| Scope | TX-P3-RI **thirteenth reversible leaf module extract**: move `cri/ingest-scale-authorization-gate.ts` SoT into `capabilities/ri/ingest-scale-authorization-gate.ts`; leave compatibility re-export at `cri/ingest-scale-authorization-gate.ts`. Gate-resolution honesty only; does not emit CONTINUOUS_INGESTION_READY or authorize Phase 3 / BENCH. Same function identity before/after. Same pattern as B18–B29. No dual-inventory merge, no rename, no mass moves. Holds unchanged. |
| Out of scope | Mass moves; dual-inventory merge; product rename; Phase-3 / hold reopen. |

Update after Independent Review of B30.

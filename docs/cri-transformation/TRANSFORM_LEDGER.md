# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B11 tip (IR) | `43119fe` → **PASS** |
| B12 tip (IR) | `71d0c8b8e2cca3ce03d37ad719c54c730a20dc5f` → **PASS** |
| B12 implementation | `50ac4fb66d5b1a58d88cf9f6f8da007ad405819a` |
| B13 implementation | `b5e28d9330c79aba3ccb1ea8882f8876a37563c1` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · `capabilities/ri/` · `capabilities/discovery/` · `scripts/cri-module-boundaries.ts`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Transform TX-P3-RI / TX-P4-DISC capability façades ≠ product Phase-3 hold.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B12 **387** / B13 **394** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B12-001 | Shared domain + RI façade | `VERIFIED` |
| TX-P3-RI | `capabilities/ri` boundary + façade (no moves) | `IN_PROGRESS` |
| TX-P4-DISC | `capabilities/discovery` boundary + façade (no moves) | `IN_PROGRESS` |
| TX-B13-001 | Discovery capability boundary/façade (`b5e28d9`) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-PQM…TX-P6-ASR | Other capability phase rows | `DISCOVERED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01–B11 | prior tips | PASS / PASS_WITH_LIMITATIONS |
| B12 | `71d0c8b` | **PASS** |

### B13 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B13** |
| Scope | TX-P4-DISC **small reversible first slice**: non-empty `capabilities/discovery/` package boundary + curated façade over `discovery/` SoT (orchestrator, Model B inventory labels, classify, prioritize). **No** file moves, **no** dual-inventory merge, **no** rename, **no** mass moves. Holds unchanged. |
| Out of scope | Moving `discovery/*`; Model A/B unification; PQM façade (next); hold reopen. |

Update after Independent Review of B13.

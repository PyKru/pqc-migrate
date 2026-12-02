# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B01–B10 tips | PASS / PASS_WITH_LIMITATIONS (see batch table) |
| B11 tip (IR) | `43119fe290db79b1ae1d3c289753c78a986bf1aa` → **PASS** |
| B11 implementation | `da180c865084d504efa6b5b2ef736259e84ea2fe` |
| B12 implementation | `50ac4fb66d5b1a58d88cf9f6f8da007ad405819a` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · [`../adr/0002-dual-inventory-sot.md`](../adr/0002-dual-inventory-sot.md) · `scripts/cri-module-boundaries.ts` · `tests/unit/cri-transform/` · `capabilities/ri/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · **product** Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

> Note: **Transform** Phase 3 / mandate Phase 8 (TX-P3-RI capability extraction) is distinct from the **product** Phase-3 hold above. B12 exercises only a coordinator-authorized small reversible TX-P3-RI slice.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B11 **378** / B12 **387** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* … TX-B11-001 | Shared domain + consumer batches | `VERIFIED` |
| TX-P3-RI | First slice: `capabilities/ri` boundary + façade over `cri/` (no moves) | `IN_PROGRESS` |
| TX-B12-001 | CRI-RI capability boundary/façade (`50ac4fb`) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-PQM…TX-P6-ASR | Other capability phase rows | `DISCOVERED` |
| TX-HOLD-* / TX-RENAME | Mandate holds / rename | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01 | `537e990` | PASS_WITH_LIMITATIONS |
| B02 | `43a5fcd` | PASS_WITH_LIMITATIONS |
| B03 | `30be9a0` | PASS |
| B04 | `c5c9f6a` | PASS |
| B05 | `1cc7e3d` | PASS |
| B06 | `5351962` | PASS |
| B07 | `d27fdc8` | PASS |
| B08 | `7906444` | PASS |
| B09 | `c1d7d8e` | PASS |
| B10 | `b728684` | PASS |
| B11 | `43119fe` | **PASS** |

### B12 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B12** |
| Scope | TX-P3-RI **small reversible first slice**: non-empty `capabilities/ri/` package boundary + curated façade re-exporting applicability / quarantine ingest / shared identity from `cri/` SoT. **No** file moves, **no** CRI-01/02 assurance expansion, **no** dual-inventory merge, **no** rename, **no** mass moves. Product Phase-3 / CRI-00 / BENCH holds unchanged. |
| Out of scope | Moving `cri/*` modules; full RI extraction; other capability packages; hold reopen. |

Update after Independent Review of B12.

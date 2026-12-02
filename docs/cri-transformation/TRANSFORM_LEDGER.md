# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B01 tip (IR) | `537e990` → **PASS_WITH_LIMITATIONS** |
| B02 tip (IR) | `43a5fcd` → **PASS_WITH_LIMITATIONS** |
| B03 tip (IR) | `30be9a0` → **PASS** |
| B04 tip (IR) | `c5c9f6a` → **PASS** |
| B05 tip (IR) | `1cc7e3d` → **PASS** |
| B06 tip (IR) | `5351962` → **PASS** |
| B07 tip (IR) | `d27fdc8` → **PASS** |
| B08 tip (IR) | `7906444` → **PASS** |
| B09 tip (IR) | `c1d7d8e` → **PASS** |
| B10 tip (IR) | `b72868427c665b1503b102331cb47ea39794764c` → **PASS** |
| B10 implementation | `27f35634324ad3703f2ca20a2fa3284e5e46e7fe` |
| B11 implementation | `da180c865084d504efa6b5b2ef736259e84ea2fe` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · [`../adr/0002-dual-inventory-sot.md`](../adr/0002-dual-inventory-sot.md) · `scripts/cri-module-boundaries.ts` · `tests/unit/cri-transform/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B10 **375** / B11 **378** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* / L01–L03 | Boundaries + remediations | `VERIFIED` / `VERIFIED_WITH_LIMITATIONS` |
| TX-DEP-* / TX-CYC-001 | Allowlisted couplings | `DEFERRED` |
| TX-B02-001…TX-B10-001 | Shared domain seeds B02–B10 | `VERIFIED` |
| TX-B11-001 | Trust-class helpers + core evidence/registry consumers (`da180c8`) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-RI…TX-P6-ASR | Capability phase rows (no READY extraction grant) | `DISCOVERED` |
| TX-HOLD-* / TX-RENAME | Mandate §17 / §19 | `NOT_AUTHORIZED` / `DEFERRED` |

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
| B10 | `b728684` | **PASS** |

### B11 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B11** |
| Scope | Beyond thin façades: shared trust-class helpers + **capability consumers** — `operationEvidenceAsSharedProvenance` in `core/evidence/operation-evidence.ts`, `hybridCompositionForAlgorithm` in `core/algorithm-registry/hybrid.ts`, provenance uses `assertSourceKindAllowsTrustClass`. **No** dual-inventory merge, mass moves, or rename. No TX-P3… extraction (still `DISCOVERED`, not READY). |
| Out of scope | Capability directory extraction; Model A/B unification; hold reopen; PHASE_META move. |

Update after Independent Review of B11.

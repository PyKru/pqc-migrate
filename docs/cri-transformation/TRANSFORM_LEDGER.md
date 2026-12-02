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
| B05 tip (IR) | `1cc7e3de402a41aa6c76e538db1031299f826bb0` → **PASS** |
| B05 implementation | `c2e4166a84980103ca4d400e9384db2b11241f35` |
| B06 implementation | `78f201422d63e827feb5ddef72f33c1978b6e488` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · [`../adr/0002-dual-inventory-sot.md`](../adr/0002-dual-inventory-sot.md) · `scripts/cri-module-boundaries.ts` · `tests/unit/cri-transform/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B05 **365** / B06 **367** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* / L01–L03 | Boundaries + remediations | `VERIFIED` / `VERIFIED_WITH_LIMITATIONS` |
| TX-DEP-* / TX-CYC-001 | Allowlisted couplings | `DEFERRED` |
| TX-B02-001 / TX-P2-001 | Evidence seed | `VERIFIED_WITH_LIMITATIONS` |
| TX-B03-001 | Parameter-identity | `VERIFIED` |
| TX-B04-001 | Inventory-identity + ADR 0002 | `VERIFIED` |
| TX-B05-001 | Evidence provenance | `VERIFIED` (IR PASS `1cc7e3d`) |
| TX-B06-001 | Standards registry seed + core façade (`78f2014`) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-RI…TX-P6-ASR | Capability extractionsctions | `DISCOVERED` |
| TX-HOLD-* / TX-RENAME | Mandate §17 / §19 | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

| Batch | Tip | IR |
|---|---|---|
| B01 | `537e990` | PASS_WITH_LIMITATIONS |
| B02 | `43a5fcd` | PASS_WITH_LIMITATIONS |
| B03 | `30be9a0` | PASS |
| B04 | `c5c9f6a` | PASS |
| B05 | `1cc7e3d` | **PASS** |

### B06 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B06** |
| Scope | Shared standards registry seed (`FIPS-203/204/205`, `SP-800-56B`) + `core/algorithm-registry` façade. **No** dual-inventory merge, **no** mass moves, **no** rename; does not claim product certification. |
| Out of scope | Full algorithm-registry move; Model A/B unification; hold reopen. |

Update after Independent Review of B06.

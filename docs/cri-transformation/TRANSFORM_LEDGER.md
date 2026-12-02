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
| B09 tip (IR) | `c1d7d8ec5143f0aee84046178236340a7fb081f2` → **PASS** |
| B09 implementation | `ce76cc9a2123ff2bc5caad7f7423615cf1c6c3a7` |
| B10 implementation | `27f35634324ad3703f2ca20a2fa3284e5e46e7fe` |
| Ledger opened | 2026-12-02 |

Companion evidence: [`phase-0-baseline.md`](./phase-0-baseline.md) · [`dependency-map.md`](./dependency-map.md) · [`module-boundaries.md`](./module-boundaries.md) · [`../adr/0002-dual-inventory-sot.md`](../adr/0002-dual-inventory-sot.md) · `scripts/cri-module-boundaries.ts` · `tests/unit/cri-transform/`

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · Phase 3 / BENCH-03 / BENCH-04 `NOT_AUTHORIZED` · no prod crypto migrate · no verdict rewrites · no CVR weaken · rename deferred.

---

## Ledger rows (summary)

| Task ID | Review / notes | Status |
|---|---|---|
| TX-P0-001…002 | Phase-0 **352**; tip B09 **373** / B10 **375** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | Dual inventory labels only (ADR 0002); merge deferred | `DISCOVERED` |
| TX-B01-* / L01–L03 | Boundaries + remediations | `VERIFIED` / `VERIFIED_WITH_LIMITATIONS` |
| TX-DEP-* / TX-CYC-001 | Allowlisted couplings | `DEFERRED` |
| TX-B02-001 / TX-P2-001 | Evidence seed | `VERIFIED_WITH_LIMITATIONS` |
| TX-B03-001 | Parameter-identity | `VERIFIED` |
| TX-B04-001 | Inventory-identity + ADR 0002 | `VERIFIED` |
| TX-B05-001 | Evidence provenance | `VERIFIED` |
| TX-B06-001 | Standards registry seed | `VERIFIED` |
| TX-B07-001 | Authorization decision contract | `VERIFIED` |
| TX-B08-001 | Risk-posture labels | `VERIFIED` |
| TX-B09-001 | Hybrid/classical-component labels | `VERIFIED` (IR PASS `c1d7d8e`) |
| TX-B10-001 | Migration-phase labels + core façade (`27f3563`) | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-RI…TX-P6-ASR | Capability phase rows | `DISCOVERED` |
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
| B09 | `c1d7d8e` | **PASS** |

### B10 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B10** |
| Scope | Shared `MigrationPhaseRef` labels (`rsa-legacy`→`pq-only`) + `core/policy-engine` façade. Aligns with legacy `MigrationPhase`. **Never** authorizes production cutover or automatic key rotation (even `pq-only`). `PHASE_META` stays in core. **No** dual-inventory merge, mass moves, or rename. |
| Out of scope | Full policy-engine / PHASE_META move; Model A/B unification; hold reopen. |

Update after Independent Review of B10.

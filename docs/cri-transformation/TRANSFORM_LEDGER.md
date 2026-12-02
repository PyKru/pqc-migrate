# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B01 tip (IR) | `537e990` → **PASS_WITH_LIMITATIONS** |
| B02 tip (IR) | `43a5fcd` → **PASS_WITH_LIMITATIONS** |
| B03 tip (IR) | `30be9a0` → **PASS** |
| B04 tip (IR) | `c5c9f6aeff069e3a7f77b962367af3dc57695a30` → **PASS** |
| B04 implementation | `3d7488dfe378d72204e54ea13ed77d7ba9f44a48` |
| B05 implementation | `c2e4166a84980103ca4d400e9384db2b11241f35` |
| Ledger opened | 2026-12-02 |
| Status enums | `DISCOVERED` · `READY` · `IN_PROGRESS` · `IMPLEMENTED_PENDING_REVIEW` · `REMEDIATION_REQUIRED` · `VERIFIED` · `VERIFIED_WITH_LIMITATIONS` · `BLOCKED` · `NOT_AUTHORIZED` · `DEFERRED` |

Companion evidence:

- [`phase-0-baseline.md`](./phase-0-baseline.md)
- [`dependency-map.md`](./dependency-map.md)
- [`module-boundaries.md`](./module-boundaries.md)
- [`../adr/0002-dual-inventory-sot.md`](../adr/0002-dual-inventory-sot.md)
- Enforcer: `scripts/cri-module-boundaries.ts`
- Tests: `tests/unit/cri-transform/`

## Holds (unchanged)

| Hold | Status |
|---|---|
| CRI-00 org disposition | `EXTERNAL_HOLD` / `NOT_AUTHORIZED` |
| Phase 3 / BENCH-03 / BENCH-04 | `NOT_AUTHORIZED` |
| Production crypto migration / auto key rotate | `NOT_AUTHORIZED` |
| Historical assurance verdict rewrites | `NOT_AUTHORIZED` |
| CVR-01 trust-boundary weakening | `NOT_AUTHORIZED` |
| README rewrite / repo rename | Deferred to Phase 11 |

---

## Ledger rows

| Task ID | Phase | Capability | Current location | Target | Authorization | Dependencies | Risk | Implementation | Review | Test evidence | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TX-P0-001 | 0 | platform | repo | n/a | CRI-TRANSFORM-01 | — | Low | `d5cd12f` | B01 IR | baseline | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-002 | 0 | platform | import graph | dependency-map | CRI-TRANSFORM-01 | TX-P0-001 | Low | `537e990` | B01–B04 IR | Phase-0 **352**; tip B04 **361** / B05 **365** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | 0 | shared-candidate | dual Model A/B | labels only | CRI-TRANSFORM-01; merge needs ADR grant | TX-P0-002 | Med | `3d7488d` | B04 PASS | ADR 0002 + inventory-identity | `DISCOVERED` (merge deferred) |
| TX-B01-001 / TX-B01-002 | 1 | platform | boundaries + SoT registry | keep | §6–7 | TX-P0-001 | Low | `537e990` | PASS_WITH_LIMITATIONS | boundary tests | `VERIFIED_WITH_LIMITATIONS` |
| TX-B01-L01 / L02 / TX-B02-L03 | 1–2 | platform | doc remediations | done | CRI-TRANSFORM-01 | — | Low | B02/B03 | closed | docs + scanner | `VERIFIED` |
| TX-DEP-* / TX-CYC-001 | 1 | platform | allowlisted couplings | invert later | CRI-TRANSFORM-01 | TX-B01-001 | Med–High | — | — | allowlists | `DEFERRED` |
| TX-P2-001 / TX-B02-001 | 2 | evidence | `shared/domain/evidence/` | keep | §7 | TX-B01-002 | Low–Med | `d46e6e9` | PASS_WITH_LIMITATIONS | evidence tests | `VERIFIED_WITH_LIMITATIONS` |
| TX-B03-001 | 2 | CRI-RI | parameter-identity | keep | §7 | TX-B02-001 | Low | `66905db` | **PASS** | parameter-identity tests | `VERIFIED` |
| TX-B04-001 | 2 | Discovery/PQM | inventory-identity + ADR 0002 | keep labels | §7; ADR 0002 | TX-P0-003 | Med | `3d7488d` | **PASS** (`c5c9f6a`) | inventory-identity tests | `VERIFIED` |
| TX-B05-001 | 2 | shared / Assurance | evidence provenance + core façade | keep | §7 | TX-B02-001 | Low | `c2e4166` | pending IR | evidence-provenance tests | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-RI…TX-P6-ASR | 3–6 | capabilities | current trees | capability pkgs | CRI-TRANSFORM-01 | TX-B05-001 | Med–High | — | — | — | `DISCOVERED` |
| TX-HOLD-* / TX-RENAME | — | — | — | — | §17 / §19 | — | — | — | — | — | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

### B01–B04 (IR complete)

| Batch | Tip | IR |
|---|---|---|
| B01 | `537e990` | PASS_WITH_LIMITATIONS |
| B02 | `43a5fcd` | PASS_WITH_LIMITATIONS |
| B03 | `30be9a0` | PASS |
| B04 | `c5c9f6a` | **PASS** |

### B05 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B05** |
| Scope | Shared `EvidenceProvenance` helpers + `core/evidence/provenance` façade. **No** dual-inventory merge, **no** mass moves, **no** rename; does not rewrite historical verdicts or imply certification. |
| Out of scope | Model A/B unification; hold reopen. |

Update this ledger after Independent Review of B05.

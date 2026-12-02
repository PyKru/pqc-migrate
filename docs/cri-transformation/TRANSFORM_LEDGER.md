# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B01 tip (IR) | `537e990a2fe9acac315dbbe7acb7d73db43b7e50` → **PASS_WITH_LIMITATIONS** |
| B02 tip (IR) | `43a5fcde6c223cbb7602e8cbfd5b961f78caebc9` → **PASS_WITH_LIMITATIONS** |
| B03 tip (IR) | `30be9a0b6183e4bfdde6ae26acc0d24c92dec9e7` → **PASS** |
| B03 implementation | `66905db798a0acc5bd81840708202948f23195a1` |
| B04 implementation | `3d7488dfe378d72204e54ea13ed77d7ba9f44a48` |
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
| Phase 3 / BENCH-03 / BENCH-04 | `NOT_AUTHORIZED` under this mandate |
| Production crypto migration / auto key rotate | `NOT_AUTHORIZED` |
| Historical assurance verdict rewrites | `NOT_AUTHORIZED` |
| CVR-01 trust-boundary weakening | `NOT_AUTHORIZED` |
| README rewrite / repo rename | Deferred to Phase 11 |

---

## Ledger rows

| Task ID | Phase | Capability | Current location | Target location | Authorization | Dependencies | Risk | Implementation commit | Review result | Test evidence | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TX-P0-001 | 0 | platform | repo root | n/a | CRI-TRANSFORM-01 | — | Low | `d5cd12f` | B01 IR | baseline suite | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-002 | 0 | platform | import graph | dependency-map | CRI-TRANSFORM-01 | TX-P0-001 | Low | `537e990` | B01–B03 IR | Phase-0 **352**; tip live B03 **355** / B04 **361** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | 0 | shared-candidate | dual Model A/B | labels in `shared/domain/assets/` | CRI-TRANSFORM-01; merge needs ADR grant | TX-P0-002 | Med | B04 tip | ADR 0002 interim dual SoT | inventory-identity + ADR | `DISCOVERED` (merge still deferred) |
| TX-B01-001 | 1 | platform | boundary enforcer | keep | CRI-TRANSFORM-01 §6 | TX-P0-001 | Low | `537e990` | PASS_WITH_LIMITATIONS | boundary tests | `VERIFIED_WITH_LIMITATIONS` |
| TX-B01-002 | 1 | shared-candidate | SoT registry | `shared/domain/**` | CRI-TRANSFORM-01 §7 | TX-B01-001 | Low | `537e990` | PASS_WITH_LIMITATIONS | SoT checks | `VERIFIED_WITH_LIMITATIONS` |
| TX-B01-L01 | 1 | platform | edge count doc | Phase-0 **352** | CRI-TRANSFORM-01 | TX-P0-002 | Low | `d46e6e9` | closed B02 IR | docs | `VERIFIED` |
| TX-B01-L02 | 1 | CRI-Discovery | ownership evidence | discovery test paths | CRI-TRANSFORM-01 | TX-B01-001 | Low | `d46e6e9` | closed B02 IR | path tests | `VERIFIED` |
| TX-B02-L03 | 2 | platform | tip vs Phase-0 counts | scanner dual fields | CRI-TRANSFORM-01 | TX-P0-002 | Low | `66905db` | closed B03 IR **PASS** | phase0=352 tip fields | `VERIFIED` |
| TX-DEP-001…006 / TX-CYC-001 | 1 | platform | allowlisted couplings | invert later | CRI-TRANSFORM-01 | TX-B01-001 | Med–High | — | — | allowlists | `DEFERRED` |
| TX-P2-001 | 2 | shared-candidate | evidence seed | `shared/domain/evidence/` | CRI-TRANSFORM-01 §7 | TX-B01-002 | Med | `d46e6e9` | B02 PASS_WITH_LIMITATIONS | evidence tests | `VERIFIED_WITH_LIMITATIONS` |
| TX-B02-001 | 2 | CRI-Assurance | evidence + core shim | keep | CRI-TRANSFORM-01 §7 | TX-P2-001 | Low | `d46e6e9` | B02 PASS_WITH_LIMITATIONS | evidence tests | `VERIFIED_WITH_LIMITATIONS` |
| TX-B03-001 | 2 | CRI-RI | parameter-identity | keep | CRI-TRANSFORM-01 §7 | TX-B02-001 | Low | `66905db` | B03 IR **PASS** (`30be9a0`) | parameter-identity tests | `VERIFIED` |
| TX-B04-001 | 2 | CRI-Discovery / CRI-PQM | inventory-identity + ADR 0002 | keep labels; merge deferred | CRI-TRANSFORM-01 §7; ADR 0002 | TX-P0-003, TX-B03-001 | Med | `3d7488d` | pending IR | inventory-identity tests | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-RI…TX-P6-ASR | 3–6 | capabilities | current trees | capability packages | CRI-TRANSFORM-01 | TX-B04-001 | Med–High | — | — | — | `DISCOVERED` |
| TX-HOLD-* / TX-RENAME | — | — | — | — | §17 / §19 | — | — | — | — | — | `NOT_AUTHORIZED` / `DEFERRED` |

---

## Batches

### B01–B03 (IR complete)

| Batch | Tip | IR |
|---|---|---|
| B01 | `537e990` | PASS_WITH_LIMITATIONS |
| B02 | `43a5fcd` | PASS_WITH_LIMITATIONS |
| B03 | `30be9a0` | **PASS** |

### B04 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B04** |
| Scope | Dual-inventory **identity labels** under `shared/domain/assets/` + discovery/migration façades + **ADR 0002** SoT plan. **No** Model A/B type merge, **no** mass moves, **no** rename. |
| Out of scope | Unification grant; core↔migration inversion; holds. |

Update this ledger after Independent Review of B04.

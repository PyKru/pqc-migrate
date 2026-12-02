# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B01 tip (IR) | `537e990a2fe9acac315dbbe7acb7d73db43b7e50` |
| B01 IR | **PASS_WITH_LIMITATIONS** — `/cursor/stores/bc-bd076739-f4ef-4374-9b14-c29d9ade6a85/internal/cri-transform-01-b01-independent-review.md` |
| B02 implementation | `d46e6e9a3e10a5cc2e149e6b07c72c56ebc9408e` (+ ledger pin commits on same branch) |
| Ledger opened | 2026-12-02 |
| Status enums | `DISCOVERED` · `READY` · `IN_PROGRESS` · `IMPLEMENTED_PENDING_REVIEW` · `REMEDIATION_REQUIRED` · `VERIFIED` · `VERIFIED_WITH_LIMITATIONS` · `BLOCKED` · `NOT_AUTHORIZED` · `DEFERRED` |

Companion evidence:

- [`phase-0-baseline.md`](./phase-0-baseline.md)
- [`dependency-map.md`](./dependency-map.md)
- [`module-boundaries.md`](./module-boundaries.md)
- Enforcer: `scripts/cri-module-boundaries.ts`
- Tests: `tests/unit/cri-transform/`

## Holds (unchanged)

| Hold | Status |
|---|---|
| CRI-00 org disposition | `EXTERNAL_HOLD` / `NOT_AUTHORIZED` to invent owners or `ACCEPTED_RISK` |
| Phase 3 product expansion | `NOT_AUTHORIZED` under this mandate |
| BENCH-03 expansion | `NOT_AUTHORIZED` under this mandate |
| BENCH-04 expansion | `NOT_AUTHORIZED` under this mandate |
| Production crypto migration / auto key rotate | `NOT_AUTHORIZED` |
| Historical assurance verdict rewrites | `NOT_AUTHORIZED` |
| CVR-01 trust-boundary weakening | `NOT_AUTHORIZED` |
| Empty target-tree bootstrap / README rewrite / repo rename | Forbidden as Phase 0 start; rename deferred to Phase 11 |

---

## Ledger rows

| Task ID | Phase | Capability | Current location | Target location | Authorization | Dependencies | Risk | Implementation commit | Review result | Test evidence | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TX-P0-001 | 0 | platform | repo root | n/a (inspect) | CRI-TRANSFORM-01 | — | Low | baseline `d5cd12f` | B01 IR PASS_WITH_LIMITATIONS | `npm test` 856 pass / 3 skip; gates 27 pass; lint 0 err / 4 warn; `tsc --noEmit` **13 errors (pre-existing FAIL)** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-002 | 0 | platform | import graph | `docs/cri-transformation/dependency-map.md` | CRI-TRANSFORM-01 | TX-P0-001 | Low | `537e990` | B01 IR PASS_WITH_LIMITATIONS (L-01 aggregate fixed on B02 tip) | boundary scanner + map doc; enforcer cross-edges **352** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | 0 | shared-candidate | dual Model A/B inventories | future `shared/domain/assets/` | CRI-TRANSFORM-01 (document only) | TX-P0-002 | Med | `537e990` (SoT registry) | B01 IR PASS_WITH_LIMITATIONS | `SHARED_DOMAIN_SOT`; unification still deferred | `DISCOVERED` |
| TX-B01-001 | 1 | platform | `scripts/cri-module-boundaries.ts` | keep (enforce before moves) | CRI-TRANSFORM-01 §6 | TX-P0-001, TX-P0-002 | Low | `537e990` | **PASS_WITH_LIMITATIONS** (IR tip `537e990`) | `tests/unit/cri-transform/module-boundaries.test.ts` | `VERIFIED_WITH_LIMITATIONS` |
| TX-B01-002 | 1 | shared-candidate | SoT registry (no file moves) | later `shared/domain/**` | CRI-TRANSFORM-01 §7 readiness | TX-B01-001 | Low | `537e990` | **PASS_WITH_LIMITATIONS** | SoT symbol checks | `VERIFIED_WITH_LIMITATIONS` |
| TX-B01-L01 | 1 | platform | baseline edge count doc | enforcer metric **352** | CRI-TRANSFORM-01 | TX-P0-002 | Low | `d46e6e9` | remediates IR L-01 | `phase-0-baseline.md` + dependency-map | `IMPLEMENTED_PENDING_REVIEW` |
| TX-B01-L02 | 1 | CRI-Discovery | ownership evidence cite | `tests/unit/discovery.test.ts` + `tests/unit/discovery-engine/` | CRI-TRANSFORM-01 | TX-B01-001 | Low | `d46e6e9` | remediates IR L-02 | ownership evidence path existence test | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-001 | 1 | platform | `core` → `engines` | invert / façade-only | CRI-TRANSFORM-01 | TX-B01-001 | Med | — | — | allowlisted | `DEFERRED` |
| TX-DEP-002 | 1–2 | platform / CRI-PQM | `core` → `migration` | platform must not own PQM orchestration | CRI-TRANSFORM-01 | TX-B01-001 | High | — | — | allowlisted (14 imports) | `DEFERRED` |
| TX-DEP-003 | 1 | CRI-RI / CRI-Assurance | `cri` → `cvr` | shared evidence-broker contract | CRI-TRANSFORM-01 | TX-B01-001 | Med | — | — | allowlisted | `DEFERRED` |
| TX-DEP-004 | 1–2 | CRI-RI / CRI-Discovery | `cri` → `discovery` | shared asset identity contract | CRI-TRANSFORM-01 | TX-P0-003 | Med | — | — | allowlisted | `DEFERRED` |
| TX-DEP-005 | 1 | CRI-RI / CRI-PQM | `cri` → `migration/assurance` | platform assurance lock | CRI-TRANSFORM-01 | TX-DEP-002 | Med | — | — | allowlisted | `DEFERRED` |
| TX-DEP-006 | 1 | CRI-Assurance / CRI-PQM | `cvr` → `migration/assurance` | shared lock/paths | CRI-TRANSFORM-01 | TX-DEP-005 | Med | — | — | allowlisted | `DEFERRED` |
| TX-CYC-001 | 1 | platform | package cycles `core⇄engines⇄migration/discovery` | acyclic facades | CRI-TRANSFORM-01 | TX-DEP-001, TX-DEP-002 | High | — | — | frozen in `KNOWN_PACKAGE_CYCLES` | `DEFERRED` |
| TX-P2-001 | 2 | shared-candidate | SoT files in place | `shared/domain/evidence/` (seeded) | CRI-TRANSFORM-01 §7 | TX-B01-002 | Med | `d46e6e9` | pending IR | shared-domain evidence tests + boundaries | `IMPLEMENTED_PENDING_REVIEW` |
| TX-B02-001 | 2 | shared-candidate / CRI-Assurance | `shared/domain/evidence/*` + core shim | keep; grow contracts incrementally | CRI-TRANSFORM-01 §7 | TX-P2-001 | Low | `d46e6e9` | pending IR | `tests/unit/cri-transform/shared-domain-evidence.test.ts` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-RI | 3 | CRI-RI | `cri/`, `intelligence/` | `capabilities/research_intelligence/` | CRI-TRANSFORM-01 §8 | TX-P2-001 | Med | — | — | — | `DISCOVERED` |
| TX-P4-DISC | 4 | CRI-Discovery | `discovery/`, `infrastructure/`, Model A | `capabilities/discovery/` | CRI-TRANSFORM-01 §9 | TX-P0-003, TX-P2-001 | High | — | — | dual inventory honesty | `DISCOVERED` |
| TX-P5-PQM | 5 | CRI-PQM | `migration/` | `capabilities/pqc_migration/` | CRI-TRANSFORM-01 §10 | TX-P2-001 | High | — | — | no prod mutate | `DISCOVERED` |
| TX-P6-ASR | 6 | CRI-Assurance | `cvr/`, `migration/assurance/`, `core/evidence/` | `capabilities/assurance/` + `platform/*` | CRI-TRANSFORM-01 §11 | TX-DEP-003…006 | High | — | — | preserve CVR boundaries | `DISCOVERED` |
| TX-HOLD-CRI00 | — | CRI-Assurance | `docs/external-holds/`, `cri/*disposition*` | external org decision | external authority | — | — | — | — | — | `NOT_AUTHORIZED` |
| TX-HOLD-PHASE3 | — | CRI-RI | `cvr/organizational-exposure/`, phase3 demos | — | mandate §17.1 | — | — | — | — | — | `NOT_AUTHORIZED` |
| TX-HOLD-BENCH03 | — | tooling | `bench/`, `docs/bench-03/` | — | mandate §17.1 | — | — | — | — | — | `NOT_AUTHORIZED` |
| TX-HOLD-BENCH04 | — | tooling | `bench/`, `docs/bench-04/` | — | mandate §17.1 | — | — | — | — | — | `NOT_AUTHORIZED` |
| TX-RENAME | 11 | platform | `pqc-migrate` | `cri` | mandate §19 | Phases 0–10 verified | High | — | — | — | `DEFERRED` |

---

## Batches

### B01 (IR complete)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B01** |
| Tip | `537e990a2fe9acac315dbbe7acb7d73db43b7e50` |
| IR | **PASS_WITH_LIMITATIONS** |
| Soft findings | L-01 edge-count **666→352**; L-02 discovery test path cite — remediated on B02 tip |

### B02 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B02** |
| Scope | Soft L-01/L-02 fixes + Phase 2 smallest slice: seed `shared/domain/evidence/` with assurance-boundary SoT + `EvidenceReference` contract; core disclaimer becomes compatibility re-export. **No** inventory merge, **no** mass moves, **no** README rewrite, **no** rename. |
| Why next | Ledger `TX-P2-001` READY after B01 IR; mandate priority = shared domain foundation after boundaries. |
| Out of scope | Dual-inventory unification; core↔migration inversion; capability extractions; holds above. |

Update this ledger after Independent Review of B02 and after every subsequent verified batch.

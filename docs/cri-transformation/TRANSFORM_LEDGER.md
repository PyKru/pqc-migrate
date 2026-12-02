# CRI-TRANSFORM-01 — Transformation Ledger

| Field | Value |
|---|---|
| Mandate | **CRI-TRANSFORM-01** |
| Repository | `pqc-migrate` (rename to `cri` = final milestone only) |
| Phase 0 baseline HEAD | `d5cd12f173219c188f29a300ae22d37f74c76464` |
| B01 tip (IR) | `537e990a2fe9acac315dbbe7acb7d73db43b7e50` |
| B01 IR | **PASS_WITH_LIMITATIONS** — `internal/cri-transform-01-b01-independent-review.md` |
| B02 tip (IR) | `43a5fcde6c223cbb7602e8cbfd5b961f78caebc9` |
| B02 IR | **PASS_WITH_LIMITATIONS** — `internal/cri-transform-01-b02-independent-review.md` |
| B02 implementation | `d46e6e9a3e10a5cc2e149e6b07c72c56ebc9408e` |
| B03 implementation | `66905db798a0acc5bd81840708202948f23195a1` |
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
| TX-P0-001 | 0 | platform | repo root | n/a (inspect) | CRI-TRANSFORM-01 | — | Low | baseline `d5cd12f` | B01 IR PASS_WITH_LIMITATIONS | `npm test` 856 pass / 3 skip; gates 27; lint 0/4; `tsc` 13 FAIL | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-002 | 0 | platform | import graph | `docs/cri-transformation/dependency-map.md` | CRI-TRANSFORM-01 | TX-P0-001 | Low | `537e990` | B01/B02 IR; L-03 tip vs Phase-0 counts | Phase-0 edges **352**; tip live after B02 **353** | `VERIFIED_WITH_LIMITATIONS` |
| TX-P0-003 | 0 | shared-candidate | dual Model A/B inventories | future `shared/domain/assets/` | CRI-TRANSFORM-01 (document only) | TX-P0-002 | Med | `537e990` | B01/B02 IR — still deferred merge | `SHARED_DOMAIN_SOT`; no merge | `DISCOVERED` |
| TX-B01-001 | 1 | platform | `scripts/cri-module-boundaries.ts` | keep | CRI-TRANSFORM-01 §6 | TX-P0-001 | Low | `537e990` | **PASS_WITH_LIMITATIONS** | boundary tests | `VERIFIED_WITH_LIMITATIONS` |
| TX-B01-002 | 1 | shared-candidate | SoT registry | `shared/domain/**` | CRI-TRANSFORM-01 §7 | TX-B01-001 | Low | `537e990` | **PASS_WITH_LIMITATIONS** | SoT checks | `VERIFIED_WITH_LIMITATIONS` |
| TX-B01-L01 | 1 | platform | baseline edge doc | Phase-0 **352** | CRI-TRANSFORM-01 | TX-P0-002 | Low | `d46e6e9` | closed under B02 IR | phase-0-baseline + map | `VERIFIED` |
| TX-B01-L02 | 1 | CRI-Discovery | ownership evidence | `discovery.test.ts` + `discovery-engine/` | CRI-TRANSFORM-01 | TX-B01-001 | Low | `d46e6e9` | closed under B02 IR | path existence test | `VERIFIED` |
| TX-B02-L03 | 2 | platform | tip vs Phase-0 edge counts | docs pin **352** vs tip **353/355** | CRI-TRANSFORM-01 | TX-P0-002 | Low | `66905db` | remediates IR L-03 | phase-0-baseline + dependency-map + scanner fields | `IMPLEMENTED_PENDING_REVIEW` |
| TX-DEP-001 | 1 | platform | `core` → `engines` | invert | CRI-TRANSFORM-01 | TX-B01-001 | Med | — | — | allowlisted | `DEFERRED` |
| TX-DEP-002 | 1–2 | platform / CRI-PQM | `core` → `migration` | invert | CRI-TRANSFORM-01 | TX-B01-001 | High | — | — | allowlisted (14) | `DEFERRED` |
| TX-DEP-003 | 1 | CRI-RI / CRI-Assurance | `cri` → `cvr` | shared broker contract | CRI-TRANSFORM-01 | TX-B01-001 | Med | — | — | allowlisted | `DEFERRED` |
| TX-DEP-004 | 1–2 | CRI-RI / CRI-Discovery | `cri` → `discovery` | shared asset identity | CRI-TRANSFORM-01 | TX-P0-003 | Med | — | — | allowlisted | `DEFERRED` |
| TX-DEP-005 | 1 | CRI-RI / CRI-PQM | `cri` → `migration/assurance` | platform lock | CRI-TRANSFORM-01 | TX-DEP-002 | Med | — | — | allowlisted | `DEFERRED` |
| TX-DEP-006 | 1 | CRI-Assurance / CRI-PQM | `cvr` → `migration/assurance` | shared lock/paths | CRI-TRANSFORM-01 | TX-DEP-005 | Med | — | — | allowlisted | `DEFERRED` |
| TX-CYC-001 | 1 | platform | package cycles | acyclic facades | CRI-TRANSFORM-01 | TX-DEP-001/002 | High | — | — | frozen cycles | `DEFERRED` |
| TX-P2-001 | 2 | shared-candidate | evidence seed | `shared/domain/evidence/` | CRI-TRANSFORM-01 §7 | TX-B01-002 | Med | `d46e6e9` | **PASS_WITH_LIMITATIONS** (B02 IR `43a5fcd`) | shared-domain evidence tests | `VERIFIED_WITH_LIMITATIONS` |
| TX-B02-001 | 2 | shared-candidate / CRI-Assurance | evidence + core shim | keep | CRI-TRANSFORM-01 §7 | TX-P2-001 | Low | `d46e6e9` | **PASS_WITH_LIMITATIONS** | `shared-domain-evidence.test.ts` | `VERIFIED_WITH_LIMITATIONS` |
| TX-B03-001 | 2 | shared-candidate / CRI-RI | `shared/domain/cryptography/parameter-identity.ts` + `cri/parameter-identity.ts` | keep; grow crypto shared types | CRI-TRANSFORM-01 §7 | TX-B02-001 | Low | `66905db` | pending IR | `parameter-identity.test.ts` | `IMPLEMENTED_PENDING_REVIEW` |
| TX-P3-RI | 3 | CRI-RI | `cri/`, `intelligence/` | `capabilities/research_intelligence/` | CRI-TRANSFORM-01 §8 | TX-B03-001 | Med | — | — | — | `DISCOVERED` |
| TX-P4-DISC | 4 | CRI-Discovery | `discovery/`, `infrastructure/`, Model A | `capabilities/discovery/` | CRI-TRANSFORM-01 §9 | TX-P0-003 | High | — | — | dual inventory honesty | `DISCOVERED` |
| TX-P5-PQM | 5 | CRI-PQM | `migration/` | `capabilities/pqc_migration/` | CRI-TRANSFORM-01 §10 | TX-P2-001 | High | — | — | no prod mutate | `DISCOVERED` |
| TX-P6-ASR | 6 | CRI-Assurance | `cvr/`, assurance, evidence | `capabilities/assurance/` + `platform/*` | CRI-TRANSFORM-01 §11 | TX-DEP-003…006 | High | — | — | preserve CVR | `DISCOVERED` |
| TX-HOLD-CRI00 | — | CRI-Assurance | external-holds | org decision | external authority | — | — | — | — | — | `NOT_AUTHORIZED` |
| TX-HOLD-PHASE3 | — | CRI-RI | phase3 demos | — | mandate §17.1 | — | — | — | — | — | `NOT_AUTHORIZED` |
| TX-HOLD-BENCH03 | — | tooling | bench-03 | — | mandate §17.1 | — | — | — | — | — | `NOT_AUTHORIZED` |
| TX-HOLD-BENCH04 | — | tooling | bench-04 | — | mandate §17.1 | — | — | — | — | — | `NOT_AUTHORIZED` |
| TX-RENAME | 11 | platform | `pqc-migrate` | `cri` | mandate §19 | Phases 0–10 | High | — | — | — | `DEFERRED` |

---

## Batches

### B01 (IR complete)

| Field | Value |
|---|---|
| Tip | `537e990` |
| IR | **PASS_WITH_LIMITATIONS** |
| Soft | L-01/L-02 remediated on B02 |

### B02 (IR complete)

| Field | Value |
|---|---|
| Tip | `43a5fcd` |
| IR | **PASS_WITH_LIMITATIONS** |
| Soft | L-03 Phase-0 **352** vs tip **353** — remediated on B03 tip |

### B03 (this tip — pending IR)

| Field | Value |
|---|---|
| Batch ID | **CRI-TRANSFORM-01-B03** |
| Scope | L-03 doc/scanner pin + shared `parameter-identity` cryptography contract + `cri` façade re-export. **No** dual-inventory merge, **no** mass moves, **no** rename. Full research records remain in `cri/types.ts`. |
| Out of scope | Model A/B unification; core↔migration inversion; holds above. |

Update this ledger after Independent Review of B03 and after every subsequent verified batch.

# CRI-TRANSFORM-01 — Import / dependency map (Phase 0)

Generated from static import analysis of TypeScript sources (relative + `@core` / `@migration` / `@/` aliases).  
Enforcer walk excludes `tests/`, `docs/`, `examples/`, `node_modules/`.  
Baseline HEAD: `d5cd12f173219c188f29a300ae22d37f74c76464`.

Machine checker: `npx tsx scripts/cri-module-boundaries.ts`.

## Package → capability maturity

| Package | Capability | Maturity | Notes |
|---|---|---|---|
| `cri/` | CRI-RI | PARTIALLY_IMPLEMENTED | Parameter-aware SRM, analyses, auth gates |
| `intelligence/` | CRI-RI | PARTIALLY_IMPLEMENTED | Ingest → exposure → recommend; depends on Discovery Model B |
| `discovery/` | CRI-Discovery | PARTIALLY_IMPLEMENTED | Model B `CryptographicAsset` + collectors |
| `infrastructure/` | CRI-Discovery | PARTIALLY_IMPLEMENTED | TLS/SSH/cert/DB/cloud collectors |
| `migration/` | CRI-PQM | PARTIALLY_IMPLEMENTED | Model A estate + plan/execute/assure |
| `cvr/` | CRI-Assurance | PARTIALLY_IMPLEMENTED | Research CVR, identity, evidence broker |
| `shared/` | shared-candidate | PARTIALLY_IMPLEMENTED | B02: evidence refs + assurance-boundary SoT |
| `core/` | platform | PARTIALLY_IMPLEMENTED | Crypto/policy/RBAC/reporting/evidence; **couples into migration**; re-exports shared disclaimer |
| `engines/` | platform | IMPLEMENTED | Thin façades |
| `cli/`, `apps/cli/`, `src/` | apps | IMPLEMENTED / PARTIALLY_IMPLEMENTED | Working CLI SoT + thin apps/cli entry + Next dashboard/API |
| `scripts/`, `bench/`, `benchmarks/` | tooling | mixed | BENCH-03/04 expansion **NOT_AUTHORIZED** |
| `integrations/` | platform | EXPERIMENTAL | Thin adapters |

## Cross-package adjacency (non-zero edges)

| From → | Notable targets |
|---|---|
| `cli` | `core`, `migration`, `infrastructure`, `cvr`, `cri`, `discovery`, `engines`, `benchmarks` |
| `src` | `core`, `migration`, `infrastructure`, `engines` |
| `scripts` | broad (demos/evidence) |
| `engines` | `core`, `migration`, `discovery`, `infrastructure` |
| `core` | `core`, `infrastructure`, **`migration`**, **`engines`** |
| `discovery` | `discovery`, `core`, `infrastructure` |
| `migration` | `migration`, `core`, `infrastructure`, `engines` |
| `intelligence` | `intelligence`, **`discovery`** |
| `cri` | `cri`, **`cvr`**, **`discovery`**, **`migration`** |
| `cvr` | `cvr`, **`migration`** |
| `infrastructure` | `infrastructure`, `core` |

## Known package cycles (frozen)

1. `core > engines > core`
2. `core > engines > discovery > core`
3. `core > engines > discovery > infrastructure > core`
4. `core > engines > migration > core`
5. `engines > migration > engines`

Ledger: `TX-CYC-001` (`DEFERRED`).

## Allowlisted ideal-rule violations

Ideal rule examples: `core` may only import `core`+`infrastructure`; `cri`/`cvr` stay self-contained until shared contracts exist.

| Edge | Count (prod walk) | Ledger |
|---|---:|---|
| `core → engines` | 3 | TX-DEP-001 |
| `core → migration` | 14 | TX-DEP-002 |
| `cri → cvr` | 2 | TX-DEP-003 |
| `cri → discovery` | 1 | TX-DEP-004 |
| `cri → migration` | 2 | TX-DEP-005 |
| `cvr → migration` | 0 | TX-DEP-006 **CLOSED** (B62 store leaf; SoT under `capabilities/assurance` uses allowlisted `capabilities→migration`) |

## Shared-domain SoT candidates (no moves yet)

| Concept | SoT path | Target hint |
|---|---|---|
| PQM Model A asset (full) | `migration/discovery/types.ts` | keep until unification grant |
| Discovery Model B asset (full) | `capabilities/discovery/types.ts` (compat: `discovery/types.ts`) | keep until unification grant |
| Inventory identity labels | `shared/domain/assets/inventory-identity.ts` (+ discovery/migration façades) | `shared/domain/assets/` |
| Research parameter model | `cri/types.ts` | `shared/domain/cryptography/` |
| Evidence package | `core/evidence/package.ts` | `platform/evidence/` |
| Assurance disclaimer | `shared/domain/evidence/assurance-boundary.ts` (core shim re-exports) | `shared/domain/evidence/` |
| Evidence reference contract | `shared/domain/evidence/references.ts` | `shared/domain/evidence/` |
| Evidence provenance contract | `shared/domain/evidence/provenance.ts` (core façade) | `shared/domain/evidence/` |
| Standards registry seed | `shared/domain/standards/registry.ts` (algorithm-registry façade) | `shared/domain/standards/` |
| Authorization decision contract | `shared/domain/policy/authorization.ts` (policy-engine façade) | `shared/domain/policy/` |
| Risk-posture labels | `shared/domain/policy/risk-posture.ts` (policy-engine façade) | `shared/domain/policy/` |
| Hybrid composition labels | `shared/domain/cryptography/hybrid-composition.ts` (cri façade) | `shared/domain/cryptography/` |
| Migration-phase labels | `shared/domain/policy/migration-phase.ts` (policy-engine façade) | `shared/domain/policy/` |
| Evidence trust-class helpers + consumers | `shared/domain/evidence/trust-class.ts`; wired via `core/evidence/operation-evidence.ts`, `core/algorithm-registry/hybrid.ts` | `shared/domain/evidence/` |
| CRI-RI capability façade (TX-P3-RI) | `capabilities/ri/` → `cri/` SoT (boundary + curated façade; no moves) | `capabilities/ri/` |
| CRI-Discovery capability façade (TX-P4-DISC) | `capabilities/discovery/` → `discovery/` SoT (boundary + curated façade; no moves; no Model A/B merge) | `capabilities/discovery/` |
| CRI-PQM capability façade (TX-P5-PQM) | `capabilities/pqc_migration/` → `migration/` SoT (planning/assessment only; planning≠execution≠cutover) | `capabilities/pqc_migration/` |
| CRI-Assurance capability façade (TX-P6-ASR) | `capabilities/assurance/` → `cvr/` SoT (evidence isolation/identity/auth preserved; no verdict rewrite) | `capabilities/assurance/` |
| CRI-Assurance organizational-exposure leaf (B70) | `capabilities/assurance/organizational-exposure/` SoT; `cvr/organizational-exposure/` compatibility barrel (directory extract; not mass move) | `capabilities/assurance/` |
| CRI-Assurance evidence-broker leaf (B71) | `capabilities/assurance/evidence-broker/` SoT; `cvr/evidence-broker/` compatibility barrel (directory extract; isolation preserved; not mass move) | `capabilities/assurance/` |
| CRI-Assurance identity leaf (B72) | `capabilities/assurance/identity/` SoT; `cvr/identity/` compatibility barrel (directory extract; identity/auth gates preserved; not mass move) | `capabilities/assurance/` |
| CRI-Assurance exposure leaf (B73) | `capabilities/assurance/exposure/` SoT; `cvr/exposure/` compatibility barrel (directory extract; not mass move) | `capabilities/assurance/` |
| CRI-Assurance research leaf (B74) | `capabilities/assurance/research/` SoT; `cvr/research/` compatibility barrel (last deferred multi-file ASR; not mass move) | `capabilities/assurance/` |
| CRI-PQM pilot leaf (B75) | `capabilities/pqc_migration/pilot.ts` SoT; `migration/pilot/validate.ts` compatibility re-export (first isolatable heavy-dep PQM; not mass move) | `capabilities/pqc_migration/` |
| CRI-PQM orchestration leaf (B76) | `capabilities/pqc_migration/orchestration.ts` SoT; `migration/orchestration/orchestrator.ts` compatibility re-export (second isolatable heavy-dep PQM; not mass move) | `capabilities/pqc_migration/` |
| CRI-PQM estate leaf (B77) | `capabilities/pqc_migration/estate.ts` SoT; `migration/estate/assess-enterprise.ts` compatibility re-export (third isolatable heavy-dep PQM; not mass move) | `capabilities/pqc_migration/` |
| CRI-PQM bind-assurance leaf (B78) | `capabilities/pqc_migration/bind-assurance.ts` SoT; `migration/readiness/bind-assurance.ts` compatibility re-export (fourth isolatable heavy-dep PQM; not mass move) | `capabilities/pqc_migration/` |
| CRI-Resilience / posture capability façade (TX-P7-RES) | `capabilities/resilience_posture/` → risk-posture + maturity leaf + `migration/assessment` SoT (not certification) | `capabilities/resilience_posture/` |
| CRI-Resilience maturity leaf (B67) | `capabilities/resilience_posture/maturity.ts` SoT; `engines/risk/maturity.ts` compatibility re-export (maturity ≠ certification) | `capabilities/resilience_posture/` |
| CRI-Resilience risk-engine leaf (B68) | `capabilities/resilience_posture/risk-engine.ts` SoT; `engines/risk/index.ts` compatibility re-export (risk engine ≠ certification/cutover) | `capabilities/resilience_posture/` |
| Apps CLI thin entry (TX-P8-APP) | `apps/cli/` → capability façades; legacy `cli/pqc-migrate.ts` remains working CLI SoT (no rewrite) | `apps/cli/` |
| Apps CLI operator routes (B79) | `apps/cli/operator-cli-routes.ts` discovery-only catalog of working `cli/*.ts` SoT paths (no rewrite / no theater) | `apps/cli/` |
| CRI-RI errors leaf (B18) | `capabilities/ri/errors.ts` SoT; `cri/errors.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI ids leaf (B19) | `capabilities/ri/ids.ts` SoT; `cri/ids.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI operator-auth leaf (B20) | `capabilities/ri/operator-auth.ts` SoT; `cri/operator-auth.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI broker-custody leaf (B21) | `capabilities/ri/broker-custody-receipt.ts` SoT; `cri/broker-custody-receipt.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI classification leaf (B22) | `capabilities/ri/classification-consistency.ts` SoT; `cri/classification-consistency.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI controlled-pilot leaf (B23) | `capabilities/ri/controlled-pilot-acceptance.ts` SoT; `cri/controlled-pilot-acceptance.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI ENG-17 IR limitations leaf (B24) | `capabilities/ri/eng17-ir-limitations.ts` SoT; `cri/eng17-ir-limitations.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI CRI-03 auth leaf (B25) | `capabilities/ri/cri-03-authorization.ts` SoT; `cri/cri-03-authorization.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI CRI-04 auth leaf (B26) | `capabilities/ri/cri-04-authorization.ts` SoT; `cri/cri-04-authorization.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI CRI-05 auth leaf (B27) | `capabilities/ri/cri-05-authorization.ts` SoT; `cri/cri-05-authorization.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI CRI-00 disposition leaf (B28) | `capabilities/ri/cri-00-residual-disposition.ts` SoT; `cri/cri-00-residual-disposition.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI CRI-00 org-disp scaffolding leaf (B29) | `capabilities/ri/cri-00-org-disposition-scaffolding.ts` SoT; `cri/cri-00-org-disposition-scaffolding.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI ingest/scale auth gate leaf (B30) | `capabilities/ri/ingest-scale-authorization-gate.ts` SoT; `cri/ingest-scale-authorization-gate.ts` compatibility re-export | `capabilities/ri/` |
| CRI-RI EXTERNAL_HOLD scaffolding leaf (B31) | `capabilities/ri/external-hold-scaffolding.ts` SoT; `cri/external-hold-scaffolding.ts` compatibility re-export | `capabilities/ri/` |
| CRI-Discovery safe-fs leaf (B32) | `capabilities/discovery/safe-fs.ts` SoT; `discovery/safe-fs.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery confidence leaf (B33) | `capabilities/discovery/confidence.ts` SoT; `discovery/confidence.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery prioritize leaf (B34) | `capabilities/discovery/prioritize.ts` SoT; `discovery/prioritize.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery classify leaf (B35) | `capabilities/discovery/classify.ts` SoT; `discovery/classify.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery scope leaf (B36) | `capabilities/discovery/scope.ts` SoT; `discovery/scope.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery identity leaf (B37) | `capabilities/discovery/identity.ts` SoT; `discovery/identity.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery tls-semantics leaf (B38) | `capabilities/discovery/tls-semantics.ts` SoT; `discovery/tls-semantics.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery inventory-custody leaf (B39) | `capabilities/discovery/inventory-custody.ts` SoT; `discovery/inventory-custody.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery orchestrator leaf (B40) | `capabilities/discovery/orchestrator.ts` SoT; `discovery/orchestrator.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-Discovery types leaf (B41) | `capabilities/discovery/types.ts` SoT; `discovery/types.ts` compatibility re-export (Model B only) | `capabilities/discovery/` |
| CRI-Discovery cbom-bridge leaf (B42) | `capabilities/discovery/cbom-bridge.ts` SoT; `discovery/cbom-bridge.ts` compatibility re-export | `capabilities/discovery/` |
| CRI-PQM assessment leaf (B43) | `capabilities/pqc_migration/assessment.ts` SoT; `migration/assessment/index.ts` compatibility re-export | `capabilities/pqc_migration/` |
| CRI-PQM destination-profile leaf (B44) | `capabilities/pqc_migration/destination-profile.ts` SoT; `migration/planning/destination-profile.ts` compatibility re-export | `capabilities/pqc_migration/` |
| CRI-PQM historical-playbook leaf (B45) | `capabilities/pqc_migration/historical-playbook.ts` SoT; `migration/planning/historical-playbook.ts` compatibility re-export | `capabilities/pqc_migration/` |
| CRI-PQM planning leaf (B46) | `capabilities/pqc_migration/planning.ts` SoT; `migration/planning/index.ts` compatibility re-export | `capabilities/pqc_migration/` |
| CRI-PQM dependency-map leaf (B47) | `capabilities/pqc_migration/dependency-map.ts` SoT; `migration/planning/dependency-map.ts` compatibility re-export | `capabilities/pqc_migration/` |
| CRI-PQM inventory-identity leaf (B48) | `capabilities/pqc_migration/inventory-identity.ts` SoT; `migration/discovery/inventory-identity.ts` compatibility re-export (Model A labels; ADR 0002) | `capabilities/pqc_migration/` |
| CRI-PQM rollback leaf (B49) | `capabilities/pqc_migration/rollback.ts` SoT; `migration/rollback/index.ts` compatibility re-export (guidance ≠ auto restore) | `capabilities/pqc_migration/` |
| CRI-PQM validation leaf (B50) | `capabilities/pqc_migration/validation.ts` SoT; `migration/validation/index.ts` compatibility re-export (roundTripProof ≠ cutover) | `capabilities/pqc_migration/` |
| CRI-PQM recovery leaf (B51) | `capabilities/pqc_migration/recovery.ts` SoT; `migration/recovery/index.ts` compatibility re-export (lab drills ≠ cutover) | `capabilities/pqc_migration/` |
| CRI-PQM targets leaf (B52) | `capabilities/pqc_migration/targets.ts` SoT; `migration/workflows/targets.ts` compatibility re-export (plans ≠ cutover; never auto-replace certs) | `capabilities/pqc_migration/` |
| CRI-PQM readiness-types leaf (B53) | `capabilities/pqc_migration/readiness-types.ts` SoT; `migration/readiness/types.ts` compatibility re-export (types ≠ production readiness) | `capabilities/pqc_migration/` |
| CRI-PQM validation-suite leaf (B54) | `capabilities/pqc_migration/validation-suite.ts` SoT; `migration/validation/suite.ts` compatibility re-export (suite ≠ cutover) | `capabilities/pqc_migration/` |
| CRI-Assurance errors leaf (B55) | `capabilities/assurance/errors.ts` SoT; `cvr/errors.ts` compatibility re-export (taxonomy ≠ verdict rewrite) | `capabilities/assurance/` |
| CRI-Assurance ids leaf (B56) | `capabilities/assurance/ids.ts` SoT; `cvr/ids.ts` compatibility re-export (IDs ≠ verdict rewrite) | `capabilities/assurance/` |
| CRI-Assurance state-machine leaf (B57) | `capabilities/assurance/state-machine.ts` SoT; `cvr/state-machine.ts` compatibility re-export (guards ≠ verdict rewrite) | `capabilities/assurance/` |
| CRI-Assurance types leaf (B58) | `capabilities/assurance/types.ts` SoT; `cvr/types.ts` compatibility re-export (types ≠ verdict rewrite) | `capabilities/assurance/` |
| CRI-Assurance history leaf (B59) | `capabilities/assurance/history.ts` SoT; `cvr/history.ts` compatibility re-export (history ≠ verdict rewrite) | `capabilities/assurance/` |
| CRI-Assurance approval-binding leaf (B60) | `capabilities/assurance/approval-binding.ts` SoT; `cvr/approval-binding.ts` compatibility re-export (binding ≠ verdict rewrite) | `capabilities/assurance/` |
| CRI-Assurance invariants leaf (B61) | `capabilities/assurance/invariants.ts` SoT; `cvr/invariants.ts` compatibility re-export (invariants ≠ verdict rewrite) | `capabilities/assurance/` |
| CRI-Assurance store leaf (B62) | `capabilities/assurance/store.ts` SoT; `cvr/store.ts` compatibility re-export (store ≠ verdict rewrite; uses migration assurance path/lock) | `capabilities/assurance/` |
| CRI-Assurance service leaf (B63) | `capabilities/assurance/service.ts` SoT; `cvr/service.ts` compatibility re-export (service ≠ verdict rewrite; local Assurance leaves only) | `capabilities/assurance/` |
| CRI-Assurance phase-3-kickoff-gate leaf (B64) | `capabilities/assurance/phase-3-kickoff-gate.ts` SoT; `cvr/phase-3-kickoff-gate.ts` compatibility re-export (kickoff readiness ≠ Phase 3 product auth) | `capabilities/assurance/` |
| CRI-Assurance phase-3-residual-disposition leaf (B65) | `capabilities/assurance/phase-3-residual-disposition.ts` SoT; `cvr/phase-3-residual-disposition.ts` compatibility re-export (residual honesty ≠ Phase 3 product auth) | `capabilities/assurance/` |
| CRI-Assurance phase-3-authorization leaf (B66) | `capabilities/assurance/phase-3-authorization.ts` SoT; `cvr/phase-3-authorization.ts` compatibility re-export (existing auth SoT leaf move; no scope expand) | `capabilities/assurance/` |
| Parameter-identity contract | `shared/domain/cryptography/parameter-identity.ts` (cri façade re-exports) | `shared/domain/cryptography/` |
| Research parameter model (full) | `cri/types.ts` | `shared/domain/cryptography/` (incremental; full records stay in CRI-RI) |
| Assurance store lock | `migration/assurance/lock.ts` | `capabilities/assurance/` |

**Honesty:** Model A and Model B remain dual SoTs until an explicit unification grant (ADR 0002). B04 adds identity **labels** only — no type merge.

Cross-package edge counts (enforcer sum, `from !== to`):

| Snapshot | Count | Notes |
|---|---:|---|
| Phase 0 / pre-`shared` | **352** | `PHASE0_CROSS_PACKAGE_EDGE_COUNT` (IR L-01) |
| B02 tip (`43a5fcd`) | **353** | + `core→shared` (IR L-03) |
| B03 tip (`30be9a0`) | **355** | + `cri→shared` (+2) parameter-identity façade |
| B04 tip (`c5c9f6a`) | **361** | + `discovery→shared` (+3) + `migration→shared` (+3) inventory façades |
| B05 tip (`1cc7e3d`) | **365** | + additional `core→shared` provenance façade imports |
| B06 tip (`5351962`) | **367** | + `core→shared` standards registry façade |
| B07 tip (`d27fdc8`) | **369** | + `core→shared` authorization decision façade |
| B08 tip (`7906444`) | **371** | + `core→shared` risk-posture façade |
| B09 tip (`c1d7d8e`) | **373** | + `cri→shared` hybrid-composition façade |
| B10 tip (`b728684`) | **375** | + `core→shared` migration-phase façade |
| B11 tip (`43119fe`) | **378** | + trust-class helpers + operation-evidence / hybrid-registry consumer edges |
| B12 tip (`71d0c8b`) | **387** | + `capabilities→cri` RI façade (TX-P3-RI first slice) |
| B13 tip (`abd52e7`) | **394** | + `capabilities→discovery` Discovery façade (TX-P4-DISC) |
| B14 tip (`2806136`) | **402** | + `capabilities→migration` PQM façade (TX-P5-PQM; planning/assessment only) |
| B15 tip (`8976bca`) | **410** | + `capabilities→cvr` Assurance façade (TX-P6-ASR) |
| B16 tip (`f3de2ac`) | **416** | + `capabilities→engines` (+ migration/shared) Resilience/posture façade (TX-P7-RES) |
| B17 tip (`3b2dede`) | **421** | + `apps→capabilities` Apps CLI thin entry (TX-P8-APP) |
| B18 tip (`fde6d69`) | **423** | + `cri→capabilities` errors leaf compat re-export (TX-P3-RI leaf) |
| B19 tip (`2faf54b`) | **425** | + `cri→capabilities` ids leaf compat re-export (TX-P3-RI leaf) |
| B20 tip (`5dc0e8a`) | **427** | + `cri→capabilities` operator-auth leaf compat re-export (TX-P3-RI leaf) |
| B21 tip (`d3c19f0`) | **429** | + `cri→capabilities` broker-custody leaf compat re-export (TX-P3-RI leaf) |
| B22 tip (`d45a3ac`) | **432** | + `cri→capabilities` classification-consistency leaf (TX-P3-RI leaf) |
| B23 tip (`60f6672`) | **434** | + `cri→capabilities` controlled-pilot-acceptance leaf (TX-P3-RI leaf) |
| B24 tip (`08ae1ac`) | **436** | + `cri→capabilities` eng17-ir-limitations leaf (TX-P3-RI leaf) |
| B25 tip (`9078f7d`) | **438** | + `cri→capabilities` cri-03-authorization leaf (TX-P3-RI leaf) |
| B26 tip (`9f906c8`) | **440** | + `cri→capabilities` cri-04-authorization leaf (TX-P3-RI leaf) |
| B27 tip (`bbf3ba7`) | **442** | + `cri→capabilities` cri-05-authorization leaf (TX-P3-RI leaf) |
| B28 tip (`d09c1ba`) | **444** | + `cri→capabilities` cri-00-residual-disposition leaf (TX-P3-RI leaf) |
| B29 tip (`0778a06`) | **446** | + `cri→capabilities` cri-00-org-disposition-scaffolding leaf (TX-P3-RI leaf) |
| B30 tip (`de3ccda`) | **448** | + `cri→capabilities` ingest-scale-authorization-gate leaf (TX-P3-RI leaf) |
| B31 tip (`b2cb238`) | **450** | + `cri→capabilities` external-hold-scaffolding leaf (TX-P3-RI leaf) |
| B32 tip (`ea33c52`) | **451** | + `discovery→capabilities` safe-fs leaf (TX-P4-DISC leaf) |
| B33 tip (`684c46c`) | **454** | + `discovery→capabilities` confidence leaf (+ leaf→`discovery/types`) (TX-P4-DISC leaf) |
| B34 tip (`d5600ca`) | **455** | + `discovery→capabilities` prioritize leaf; façade retargets off discovery/ (net +1) (TX-P4-DISC leaf) |
| B35 tip (`50ae76f`) | **456** | + `discovery→capabilities` classify leaf; façade retargets off discovery/ (net +1) (TX-P4-DISC leaf) |
| B36 tip (`5ec59b4`) | **459** | + `discovery→capabilities` scope leaf (+ leaf→`discovery/types`) (TX-P4-DISC leaf) |
| B37 tip (`4837852`) | **461** | + `discovery→capabilities` identity leaf (+ leaf→`discovery/types`) (TX-P4-DISC leaf) |
| B38 tip (`9beadd9`) | **464** | + `discovery→capabilities` tls-semantics leaf (+ leaf→discovery/collectors) (TX-P4-DISC leaf) |
| B39 tip (`5e3e63f`) | **468** | + `discovery→capabilities` inventory-custody leaf (+ leaf→discovery collectors/types) (TX-P4-DISC leaf) |
| B40 tip (`1c685a5`) | **477** | + `discovery→capabilities` orchestrator leaf (+ collector/types edges; façade retarget) (TX-P4-DISC leaf) |
| B41 tip (`cdefc74`) | **471** | + types compat; capability leaves retarget off `discovery/types` (net −6) (TX-P4-DISC leaf) |
| B42 tip (`440788b`) | **472** | + `discovery→capabilities` cbom-bridge compat; `capabilities→core` allowed (TX-P4-DISC leaf) |
| B43 tip (`8f8d083`) | **474** | + `migration→capabilities` assessment leaf compat (TX-P5-PQM leaf) |
| B44 tip (`cf94ca7`) | **477** | + `migration→capabilities` destination-profile leaf compat (TX-P5-PQM leaf) |
| B45 tip (`cf1a908`) | **481** | + `migration→capabilities` historical-playbook leaf compat (TX-P5-PQM leaf) |
| B46 tip (`0b0d4e8`) | **483** | + `migration→capabilities` planning leaf compat (TX-P5-PQM leaf) |
| B47 tip (`21f670d`) | **487** | + `migration→capabilities` dependency-map leaf + capabilities→infrastructure (TX-P5-PQM leaf) |
| B48 tip (`bb08f9d`) | **487** | inventory-identity leaf: net 0 (compat + SoT trade façade/migration→shared edges) (TX-P5-PQM leaf) |
| B49 tip (`8afdd51`) | **489** | + `migration→capabilities` rollback leaf compat + capabilities→core crypto/policy (TX-P5-PQM leaf) |
| B50 tip (`8c1fa06`) | **490** | + `migration→capabilities` validation leaf compat (TX-P5-PQM leaf) |
| B51 tip (`1919767`) | **493** | + `migration→capabilities` recovery leaf compat + orchestration/core edges (TX-P5-PQM leaf) |
| B52 tip (`80bd6a2`) | **495** | + `migration→capabilities` targets leaf compat + capabilities→core policy (TX-P5-PQM leaf) |
| B53 tip (`1d53733`) | **496** | + `migration→capabilities` readiness-types leaf compat (TX-P5-PQM leaf) |
| B54 tip (`774e56d`) | **498** | + `migration→capabilities` validation-suite leaf + core/infrastructure deps (TX-P5-PQM leaf) |
| B55 tip (`1aac016`) | **500** | + `cvr→capabilities` errors leaf compat (TX-P6-ASR first leaf) |
| B56 tip (`85d5df1`) | **502** | + `cvr→capabilities` ids leaf compat (TX-P6-ASR second leaf) |
| B57 tip (`44a59ff`) | **503** | + `cvr→capabilities` state-machine leaf compat / façade retarget net (TX-P6-ASR third leaf) |
| B58 tip (`50e20a7`) | **504** | + `cvr→capabilities` types leaf compat / state-machine inward types retarget net (TX-P6-ASR fourth leaf) |
| B59 tip (`4e92002`) | **505** | + `cvr→capabilities` history leaf compat (TX-P6-ASR fifth leaf) |
| B60 tip (`a412156`) | **506** | + `cvr→capabilities` approval-binding leaf compat (TX-P6-ASR sixth leaf) |
| B61 tip (`dd189fc`) | **507** | + `cvr→capabilities` invariants leaf compat (TX-P6-ASR seventh leaf) |
| B62 tip (`1ec7e3d`) | **509** | + `cvr→capabilities` store compat (+2); store SoT `capabilities→migration` (+2); clears `cvr→migration` (−2) (TX-P6-ASR eighth leaf) |
| B63 tip (`5552b31`) | **511** | + `cvr→capabilities` service compat (+2) (TX-P6-ASR ninth leaf) |
| B64 tip (`dc4405d`) | **513** | + `cvr→capabilities` phase-3-kickoff-gate compat (+2) (TX-P6-ASR tenth leaf) |
| B65 tip (`49bca34`) | **515** | + `cvr→capabilities` phase-3-residual-disposition compat (+2) (TX-P6-ASR eleventh leaf) |
| B66 tip (`773d746`) | **516** | + `cvr→capabilities` phase-3-authorization compat (+2); façade retarget off cvr (−1) (TX-P6-ASR twelfth leaf) |
| B67 tip (`2242c07`) | **516** | + `engines→capabilities` maturity compat (+2); façade retarget off engines (−2); net 0 (TX-P7-RES first leaf) |
| B68 tip (`b7fe847` / feat `93dfdfa`) | **516** | + `engines→capabilities` risk-engine compat (+2); engines→migration (−2); net 0 (TX-P7-RES second leaf) |
| B69 status (`d28a189`) | **516** | TX-P7-RES clean reversible leaves exhausted; shared `risk-posture` stays shared SoT |
| B70 tip (`088d4c7` / feat `6e75b45`) | **520** | + `cvr→capabilities` organizational-exposure compat (+4) (TX-P6-ASR first multi-file directory extract) |
| B71 tip (`123f77e` / feat `7fa2179`) | **525** | + `cvr→capabilities` evidence-broker compat; façade retarget off cvr (−2); net +5 (TX-P6-ASR second multi-file directory extract) |
| B72 tip (`bfd63b2` / feat `51f597b`) | **537** | + `cvr→capabilities` identity compat; façade retarget off cvr (−2); + capabilities→cvr research integrity-gate; net +12 (TX-P6-ASR third multi-file directory extract) |
| B73 tip (`ae7064e` / feat `bbddaa6`) | **550** | + `cvr→capabilities` exposure compat; + capabilities→cvr research pipeline; net +13 (TX-P6-ASR fourth multi-file directory extract) |
| B74 tip (`408d0d4` / feat `95e7bab`) | **560** | + `cvr→capabilities` research compat; local identity/exposure research retarget (−2 capabilities→cvr); net +10 (TX-P6-ASR last deferred multi-file directory extract) |
| B75 tip (`66d2a09` / feat `7784f1c`) | **564** | + `migration→capabilities` pilot compat; + capabilities→migration execution/orchestration; + core/infra pilot deps; net +4 (TX-P5-PQM first isolatable heavy-dep leaf) |
| B76 tip (`14355b6` / feat `007475f`) | **564** | + `migration→capabilities` orchestration compat; + capabilities→core policy-engine; −2 capabilities→migration (recovery/pilot local retarget); net 0 (TX-P5-PQM second isolatable heavy-dep leaf) |
| B77 tip (`3f2c739` / feat `bda9df6`) | **568** | + `migration→capabilities` estate compat; + capabilities→migration discovery; + core/engines/infra estate deps; net +4 (TX-P5-PQM third isolatable heavy-dep leaf) |
| B78 tip (`3f596f3` / feat `36cccac`) | **573** | + `migration→capabilities` bind-assurance compat; + capabilities→migration assurance (run/verify/subject-binding); net +5 (TX-P5-PQM fourth isolatable heavy-dep leaf) |
| B79 tip (`71038ce` / feat `9951400`) | **573** | TX-P8-APP thin operator-CLI route table (same-package; net 0 cross-package edges) |
| B80 status tip (`3067be5` / docs `02e801b`) | **573** | NO_READY_LEAF — docs/ledger only; tip unchanged |
| B81 verification tip (`bc8a015`) | **573** | Full-platform verification (docs + evidence; tip edges unchanged) |

# CRI-TRANSFORM-01-B01 — Module boundary contracts

## Intent

Establish **understandable and enforceable** architectural boundaries before large file movements (mandate Phase 1), then grow shared-domain contracts incrementally (Phase 2).

**B01** (historical):

1. Documents package ownership → CRI capability mapping.
2. Named shared-domain SoT candidates **before** creating `shared/domain/`.
3. Freezes known illegal import edges and package cycles.
4. Fails CI/unit tests if new unexpected edges or cycles appear.

**B02+** seed non-empty `shared/domain/**` contracts (evidence, then cryptography parameter-identity) without mass moves or inventory merge.

## Non-goals (explicit)

- No empty placeholder packages (B02 seeds **non-empty** `shared/domain/evidence/` contracts only).
- No full target tree (`apps/`, `capabilities/`, …) and no mass moves.
- No README rewrite; no repository rename.
- No dual-inventory merge; no core↔migration inversion yet.
- No hold reopen (CRI-00, Phase 3, BENCH-03/04, prod crypto mutate, verdict rewrites, CVR weakening).

## Enforcement

| Artifact | Role |
|---|---|
| `scripts/cri-module-boundaries.ts` | Ownership table, SoT registry, ideal edges, allowlists, scanner |
| `tests/unit/cri-transform/module-boundaries.test.ts` | Vitest lock |
| `npm run boundaries` | CLI summary + assert |

## Acceptance mapped to Phase 1

| Criterion | How B01 satisfies |
|---|---|
| Every major module has documented responsibility | `PACKAGE_OWNERSHIP` + this doc / ledger |
| Cross-capability interfaces identified | allowlisted edges TX-DEP-001…006 + dependency-map |
| Shared domain concepts have explicit ownership | `SHARED_DOMAIN_SOT` (dual inventory named) |
| No undocumented circular dependency introduced | `KNOWN_PACKAGE_CYCLES` freeze |
| APIs/CLI remain compatible | no runtime behavior changes in B01 |
| Architecture decisions have concrete evidence | scanner output + baseline docs |

## B02 follow-on (shared domain seed)

`TX-P2-001` / `TX-B02-001` — evidence reference contract + assurance-boundary SoT under `shared/domain/evidence/`, with `core/interop/external/assurance-disclaimer.ts` as compatibility re-export. Inventory unification remains deferred.

## B03 follow-on (parameter identity)

`TX-B03-001` — `shared/domain/cryptography/parameter-identity.ts` + `cri/parameter-identity.ts` façade. Full research records stay in `cri/types.ts`. No Model A/B merge.

## B04 follow-on (inventory identity labels + ADR)

`TX-B04-001` — `shared/domain/assets/inventory-identity.ts`, discovery/migration façades, and `docs/adr/0002-dual-inventory-sot.md`. Labels only; **no** Model A/B type merge.

## B05 follow-on (evidence provenance)

`TX-B05-001` — `shared/domain/evidence/provenance.ts` + `core/evidence/provenance.ts` façade. Does not rewrite historical verdicts or imply certification.

## B06 follow-on (standards registry seed)

`TX-B06-001` — `shared/domain/standards/registry.ts` + `core/algorithm-registry/standards.ts` façade. Catalog seed only; algorithm records stay in `core/algorithm-registry`; no product certification claim.

## B07 follow-on (authorization decision contract)

`TX-B07-001` — `shared/domain/policy/authorization.ts` + `core/policy-engine/authorization.ts` façade. Explicit gate contract only; full phase/downgrade policy stays in `core/policy-engine`; never implies production cutover.

## B08 follow-on (risk-posture labels)

`TX-B08-001` — `shared/domain/policy/risk-posture.ts` + `core/policy-engine/risk-posture.ts` façade. Labels only (`baseline`/`elevated`/`emergency`); never reopen holds or imply cutover. Negotiation logic stays in `core/policy-engine`.

## B09 follow-on (hybrid/classical-component labels)

`TX-B09-001` — `shared/domain/cryptography/hybrid-composition.ts` + `cri/hybrid-composition.ts` façade. Labels only; **hybrid labeling ≠ assurance** (CRI-04). Full hybrid-assurance analysis stays in `cri/hybrid-assurance-analysis.ts`.

## B10 follow-on (migration-phase labels)

`TX-B10-001` — `shared/domain/policy/migration-phase.ts` + `core/policy-engine/migration-phase.ts` façade. Labels only (`rsa-legacy`→`pq-only`); never authorize cutover or auto key rotation. `PHASE_META` stays in `core/policy-engine`.

## B11 follow-on (trust-class helpers + capability consumers)

`TX-B11-001` — `shared/domain/evidence/trust-class.ts` helpers; wired into provenance, `core/evidence/operation-evidence.ts` (`operationEvidenceAsSharedProvenance`), and `core/algorithm-registry/hybrid.ts` (`hybridCompositionForAlgorithm`). Beyond thin façades: real platform consumers. No inventory merge / mass moves / rename.

## B12 follow-on (TX-P3-RI first slice — boundary + façade)

`TX-P3-RI` / `TX-B12-001` — non-empty `capabilities/ri/` package boundary + curated façade over existing `cri/` SoT. **No** file moves. Does not expand CRI-01/02 assurance claims; preserves quarantine/applicability/provenance via re-exports. Transform Phase 3 ≠ product Phase-3 hold.

## B13 follow-on (TX-P4-DISC first slice — Discovery boundary + façade)

`TX-P4-DISC` / `TX-B13-001` — non-empty `capabilities/discovery/` package boundary + curated façade over existing `discovery/` SoT. **No** file moves. **No** Model A/B merge (ADR 0002). Parallel pattern to B12 RI façade.

## B14 follow-on (TX-P5-PQM first slice — PQM boundary + façade)

`TX-P5-PQM` / `TX-B14-001` — non-empty `capabilities/pqc_migration/` package boundary + curated façade over `migration/` SoT (**planning + assessment + Model A labels** only). Planning ≠ execution ≠ cutover; no production migrate auth. Execution APIs stay in `migration/execution`.

## B15 follow-on (TX-P6-ASR first slice — Assurance boundary + façade)

`TX-P6-ASR` / `TX-B15-001` — non-empty `capabilities/assurance/` package boundary + curated façade over `cvr/` SoT (disclaimer, evidence-broker auth, reviewer identity/authz, state-machine guards, CRI-00 honesty markers). Does **not** weaken evidence isolation / identity / auth; does **not** rewrite verdicts. **IR PASS** on `8976bca`.

## B16 follow-on (TX-P7-RES first slice — Resilience / posture boundary + façade)

`TX-P7-RES` / `TX-B16-001` — non-empty `capabilities/resilience_posture/` package boundary + curated façade over existing assess/posture SoT (`shared/domain/policy/risk-posture`, `engines/risk/maturity`, `migration/assessment`). Maturity / posture labels ≠ certification; no production cutover / hold reopen. **No** file moves. **IR PASS** on `f3de2ac`.

## B17 follow-on (TX-P8-APP first slice — Apps CLI thin entry)

`TX-P8-APP` / `TX-B17-001` — non-empty `apps/cli/` thin entry that routes capability discovery through existing façades and documents that working CLI SoT remains `cli/pqc-migrate.ts`. Does **not** rewrite the working CLI. No empty `apps/api` / `apps/web` theater. Boundary package `apps` registered; cycle matching is rotation-invariant so package-list growth does not invent “new” known cycles. **IR PASS** on `3b2dede`.

## B18 follow-on (TX-P3-RI first leaf extract — `errors`)

`TX-P3-RI` / `TX-B18-001` — first reversible **leaf module extract**: SoT for `CriDomainError` / `CriErrorCode` moves to `capabilities/ri/errors.ts`; `cri/errors.ts` becomes a compatibility re-export. Same class identity across old path / leaf / façade. Transitional `cri↔capabilities` package cycle recorded as known. **No** mass moves / dual-inventory merge / rename. **IR PASS** on `fde6d69`.

## B19 follow-on (TX-P3-RI second leaf extract — `ids`)

`TX-P3-RI` / `TX-B19-001` — second reversible leaf extract (same pattern as B18): SoT for SRM identifier helpers (`newSrmId`, `deterministicToken`, digests, `parameterTupleHash`) moves to `capabilities/ri/ids.ts`; `cri/ids.ts` becomes a compatibility re-export. Same function identity across old path / leaf / façade. **IR PASS** on `2faf54b`.

## B20 follow-on (TX-P3-RI third leaf extract — `operator-auth`)

`TX-P3-RI` / `TX-B20-001` — third reversible leaf extract (same pattern): SoT for operator auth boundaries (`actorLabel`, `requireReconcileOperator`, `requireResearchReviewer`, `requireHistoryRewriteAuthority`) moves to `capabilities/ri/operator-auth.ts`; `cri/operator-auth.ts` becomes a compatibility re-export. Depends on already-extracted `errors` leaf in-package. **IR PASS** on `5dc0e8a`.

## B21 follow-on (TX-P3-RI fourth leaf extract — `broker-custody-receipt`)

`TX-P3-RI` / `TX-B21-001` — fourth reversible leaf extract (same pattern): SoT for broker custody receipt crypto/parsers moves to `capabilities/ri/broker-custody-receipt.ts`; `cri/broker-custody-receipt.ts` becomes a compatibility re-export. Depends on already-extracted `errors` leaf in-package; no lifecycle imports (acyclic). **IR PASS** on `d3c19f0`.

## B22 follow-on (TX-P3-RI fifth leaf extract — `classification-consistency`)

`TX-P3-RI` / `TX-B22-001` — fifth reversible leaf extract (same pattern): SoT for ParameterSet↔AlgebraicStructure consistency (L-FA1) moves to `capabilities/ri/classification-consistency.ts`; `cri/classification-consistency.ts` becomes a compatibility re-export. Type-only dependency on `cri/types` retained. **IR PASS** on `d45a3ac`.

## B23 follow-on (TX-P3-RI sixth leaf extract — `controlled-pilot-acceptance`)

`TX-P3-RI` / `TX-B23-001` — sixth reversible leaf extract (same pattern): SoT for controlled-pilot operational acceptance assessment lock (ENG-17) moves to `capabilities/ri/controlled-pilot-acceptance.ts`; `cri/controlled-pilot-acceptance.ts` becomes a compatibility re-export. Assessment-only; explicit non-claims keep Phase 3 / CRI-00 / BENCH unauthorized. **IR PASS** on `60f6672`.

## B24 follow-on (TX-P3-RI seventh leaf extract — `eng17-ir-limitations`)

`TX-P3-RI` / `TX-B24-001` — seventh reversible leaf extract (same pattern): SoT for ENG-17 IR limitations honesty lock (L-IR17-01…03) moves to `capabilities/ri/eng17-ir-limitations.ts`; `cri/eng17-ir-limitations.ts` becomes a compatibility re-export. Sibling dependency on B23 `controlled-pilot-acceptance` leaf retained. Assessment-only; does not invent owners or authorize Phase 3 / BENCH. **IR PASS** on `08ae1ac`.

## B25 follow-on (TX-P3-RI eighth leaf extract — `cri-03-authorization`)

`TX-P3-RI` / `TX-B25-001` — eighth reversible leaf extract (same pattern): SoT for CRI-03 cryptographic diversity authorization lock moves to `capabilities/ri/cri-03-authorization.ts`; `cri/cri-03-authorization.ts` becomes a compatibility re-export. Retains CRI-00 EXTERNAL_HOLD and A1 ADVANCED_NOT_COMPLETE honesty; does not authorize CRI-04/05 or Phase 3. **IR PASS** on `9078f7d`.

## B26 follow-on (TX-P3-RI ninth leaf extract — `cri-04-authorization`)

`TX-P3-RI` / `TX-B26-001` — ninth reversible leaf extract (same pattern): SoT for CRI-04 hybrid security assurance authorization lock moves to `capabilities/ri/cri-04-authorization.ts`; `cri/cri-04-authorization.ts` becomes a compatibility re-export. Retains CRI-00 EXTERNAL_HOLD and A1 ADVANCED_NOT_COMPLETE honesty; does not authorize CRI-05 or Phase 3. **IR PASS** on `9f906c8`.

## B27 follow-on (TX-P3-RI tenth leaf extract — `cri-05-authorization`)

`TX-P3-RI` / `TX-B27-001` — tenth reversible leaf extract (same pattern): SoT for CRI-05 cryptographic agility authorization lock moves to `capabilities/ri/cri-05-authorization.ts`; `cri/cri-05-authorization.ts` becomes a compatibility re-export. Retains CRI-00 EXTERNAL_HOLD and A1 ADVANCED_NOT_COMPLETE honesty; does not authorize Phase 3 / BENCH / migration. **IR PASS** on `bbf3ba7`.

## Main sync before B28

`git merge origin/main` → **Already up to date** at `d5cd12f` (PRs #42/#43 already present in Phase-0 baseline).

## B28 follow-on (TX-P3-RI eleventh leaf extract — `cri-00-residual-disposition`)

`TX-P3-RI` / `TX-B28-001` — eleventh reversible leaf extract (same pattern): SoT for CRI-00 residual disposition engineering honesty lock moves to `capabilities/ri/cri-00-residual-disposition.ts`; `cri/cri-00-residual-disposition.ts` becomes a compatibility re-export. Organizational disposition remains incomplete / EXTERNAL_HOLD; does not fabricate owner risk acceptances. **IR PASS** on `d09c1ba`.

## B29 follow-on (TX-P3-RI twelfth leaf extract — `cri-00-org-disposition-scaffolding`)

`TX-P3-RI` / `TX-B29-001` — twelfth reversible leaf extract (same pattern): SoT for CRI-00 organizational disposition scaffolding honesty lock moves to `capabilities/ri/cri-00-org-disposition-scaffolding.ts`; `cri/cri-00-org-disposition-scaffolding.ts` becomes a compatibility re-export. Sibling dependency on B28 `cri-00-residual-disposition` leaf retained. Scaffolding only; does not invent owners / ACCEPTED_RISK or mark org disposition complete. **IR PASS** on `0778a06`.

## B30 follow-on (TX-P3-RI thirteenth leaf extract — `ingest-scale-authorization-gate`)

`TX-P3-RI` / `TX-B30-001` — thirteenth reversible leaf extract (same pattern): SoT for continuous ingest / scale validation authorization gate moves to `capabilities/ri/ingest-scale-authorization-gate.ts`; `cri/ingest-scale-authorization-gate.ts` becomes a compatibility re-export. Gate-resolution honesty only; does not emit CONTINUOUS_INGESTION_READY or authorize Phase 3 / BENCH. **IR PASS** on `de3ccda`.

## B31 follow-on (TX-P3-RI fourteenth leaf extract — `external-hold-scaffolding`)

`TX-P3-RI` / `TX-B31-001` — fourteenth reversible leaf extract (same pattern): SoT for residual EXTERNAL_HOLD / FORBIDDEN honesty scaffolding moves to `capabilities/ri/external-hold-scaffolding.ts`; `cri/external-hold-scaffolding.ts` becomes a compatibility re-export. Scaffolding complete ≠ hold resolved. Discovery leaf extracts deferred while RI still had this clean node-only leaf. **IR PASS** on `b2cb238`.

## B32 follow-on (TX-P4-DISC first leaf extract — `safe-fs`)

`TX-P4-DISC` / `TX-B32-001` — first reversible discovery leaf extract (same pattern as RI leaves): SoT for TOCTOU-safe FS helpers moves to `capabilities/discovery/safe-fs.ts`; `discovery/safe-fs.ts` becomes a compatibility re-export. Opens transitional `discovery→capabilities` edges/cycles (allowlisted). Clean node-only RI leaves exhausted; remaining RI modules with heavy `cri` deps stay deferred. **IR PASS** on `ea33c52`.

## B33 follow-on (TX-P4-DISC second leaf extract — `confidence`)

`TX-P4-DISC` / `TX-B33-001` — second reversible discovery leaf extract: SoT for ADV-DISC-007 ordinal confidence-band calibration moves to `capabilities/discovery/confidence.ts`; `discovery/confidence.ts` becomes a compatibility re-export. Honesty retained: ordinal evidence bands ≠ calibrated probability / risk score. Collector imports via old path remain valid. **IR PASS** on `684c46c`.

## B34 follow-on (TX-P4-DISC third leaf extract — `prioritize`)

`TX-P4-DISC` / `TX-B34-001` — third reversible discovery leaf extract: SoT for explainable migration prioritization moves to `capabilities/discovery/prioritize.ts`; `discovery/prioritize.ts` becomes a compatibility re-export. Recommendations only — not a production cutover grant. Façade retargets to local leaf SoT. **IR PASS** on `d5600ca`.

## B35 follow-on (TX-P4-DISC fourth leaf extract — `classify`)

`TX-P4-DISC` / `TX-B35-001` — fourth reversible discovery leaf extract: SoT for quantum/algorithm classification helpers moves to `capabilities/discovery/classify.ts`; `discovery/classify.ts` becomes a compatibility re-export. Classification / priority guidance only — not a production cutover grant. Façade retargets to local leaf SoT; collector imports via old path remain valid. **IR PASS** on `50ae76f`.

## B36 follow-on (TX-P4-DISC fifth leaf extract — `scope`)

`TX-P4-DISC` / `TX-B36-001` — fifth reversible discovery leaf extract: SoT for filesystem/TLS scope validation moves to `capabilities/discovery/scope.ts`; `discovery/scope.ts` becomes a compatibility re-export. Scope containment only — not a cutover grant; TLS probes still require `authorizeTls: true`. Collector/orchestrator imports via old path remain valid. **IR PASS** on `5ec59b4`.

## B37 follow-on (TX-P4-DISC sixth leaf extract — `identity`)

`TX-P4-DISC` / `TX-B37-001` — sixth reversible discovery leaf extract: SoT for stable asset identity / dedup helpers moves to `capabilities/discovery/identity.ts`; `discovery/identity.ts` becomes a compatibility re-export. E2E-EXP-02 honesty retained: certificate fingerprint ≠ TLS service identity; associations via relatedAssetIds. **IR PASS** on `4837852`.

## B38 follow-on (TX-P4-DISC seventh leaf extract — `tls-semantics`)

`TX-P4-DISC` / `TX-B38-001` — seventh reversible discovery leaf extract: SoT for ADV-DISC-004 active TLS negotiated semantics moves to `capabilities/discovery/tls-semantics.ts`; `discovery/tls-semantics.ts` becomes a compatibility re-export. SEM-02 field separation retained; does not authorize TLS probes or cutover. **IR PASS** on `9beadd9`.

## B39 follow-on (TX-P4-DISC eighth leaf extract — `inventory-custody`)

`TX-P4-DISC` / `TX-B39-001` — eighth reversible discovery leaf extract: SoT for INV-CUST inventory custody receipts moves to `capabilities/discovery/inventory-custody.ts`; `discovery/inventory-custody.ts` becomes a compatibility re-export. Forged contentFingerprint alone cannot authorize CONFIRMED; HMAC over verified artifact bytes required. **IR PASS** on `5e3e63f`.

## B40 follow-on (TX-P4-DISC ninth leaf extract — `orchestrator`)

`TX-P4-DISC` / `TX-B40-001` — ninth reversible discovery leaf extract: SoT for multi-collector discovery orchestration moves to `capabilities/discovery/orchestrator.ts`; `discovery/orchestrator.ts` becomes a compatibility re-export. Local-first; TLS still requires authorizeTls; private keys never collected. Façade retargets to local leaf SoT. **IR PASS** on `1c685a5`.

## B41 follow-on (TX-P4-DISC tenth leaf extract — `types`)

`TX-P4-DISC` / `TX-B41-001` — tenth reversible discovery leaf extract: SoT for Model B discovery inventory types moves to `capabilities/discovery/types.ts`; `discovery/types.ts` becomes a compatibility re-export. Does **not** merge Model A estate types (ADR 0002). Capability leaves retarget to local `./types`. **IR PASS_WITH_LIMITATIONS** on `cdefc74` (L-TX-B41-01 blank impl SHA — fixed on B42).

## B42 follow-on (TX-P4-DISC eleventh leaf extract — `cbom-bridge`)

`TX-P4-DISC` / `TX-B42-001` — eleventh reversible discovery leaf extract: SoT for inventory→CycloneDX CBOM bridge moves to `capabilities/discovery/cbom-bridge.ts`; `discovery/cbom-bridge.ts` becomes a compatibility re-export. ADV-DISC-001/008 honesty retained. Intentional `capabilities→core` allowlist for CBOM interop (shortens strangler cycle `core>engines>discovery>capabilities>core`). **IR PASS** on `440788b`. L-TX-B41-01 closed.

## B43 follow-on (TX-P5-PQM first leaf extract — `assessment`)

`TX-P5-PQM` / `TX-B43-001` — first reversible PQM leaf extract: SoT for assessment / risk-posture scoring moves to `capabilities/pqc_migration/assessment.ts`; `migration/assessment/index.ts` becomes a compatibility re-export. Assessment ≠ execution ≠ production cutover; posture is operator-selected. Intentional `migration→capabilities` allowlist for strangler compat. **IR PASS** on `8f8d083`.

## B44 follow-on (TX-P5-PQM second leaf extract — `destination-profile`)

`TX-P5-PQM` / `TX-B44-001` — second reversible PQM leaf extract: SoT for pure-PQ destination profile / cutover waves moves to `capabilities/pqc_migration/destination-profile.ts`; `migration/planning/destination-profile.ts` becomes a compatibility re-export. Hybrid transition-only; Wave D never auto-replaces certs; planning ≠ cutover. **IR PASS** on `cf94ca7`.

## B45 follow-on (TX-P5-PQM third leaf extract — `historical-playbook`)

`TX-P5-PQM` / `TX-B45-001` — third reversible PQM leaf extract: SoT for historical RSA break-glass playbook moves to `capabilities/pqc_migration/historical-playbook.ts`; `migration/planning/historical-playbook.ts` becomes a compatibility re-export. Does not un-leak past harvests; classifyRsaUsage used for classification only — execution/cutover APIs stay off the façade. **IR PASS** on `cf1a908`.

## B46 follow-on (TX-P5-PQM fourth leaf extract — `planning`)

`TX-P5-PQM` / `TX-B46-001` — fourth reversible PQM leaf extract: SoT for MigrationPlan composition moves to `capabilities/pqc_migration/planning.ts`; `migration/planning/index.ts` becomes a compatibility re-export. Planning ≠ execution ≠ cutover; composes local destination-profile / historical-playbook leaves. **IR PASS** on `0b0d4e8`.

## B47 follow-on (TX-P5-PQM fifth leaf extract — `dependency-map`)

`TX-P5-PQM` / `TX-B47-001` — fifth reversible PQM leaf extract: SoT for dependency-map / sequencing moves to `capabilities/pqc_migration/dependency-map.ts`; `migration/planning/dependency-map.ts` becomes a compatibility re-export. Never auto-replace certs; intentional `capabilities→infrastructure` allowlist for cert/TLS inventory types. **IR PASS** on `21f670d`.

## B48 follow-on (TX-P5-PQM sixth leaf extract — `inventory-identity`)

`TX-P5-PQM` / `TX-B48-001` — sixth reversible PQM leaf extract: SoT for Model A inventory identity labels moves to `capabilities/pqc_migration/inventory-identity.ts`; `migration/discovery/inventory-identity.ts` becomes a compatibility re-export. Labels only — no Model B merge (ADR 0002). **IR PASS** on `bb08f9d`.

## B49 follow-on (TX-P5-PQM seventh leaf extract — `rollback`)

`TX-P5-PQM` / `TX-B49-001` — seventh reversible PQM leaf extract: SoT for rollback guidance + lab checkpoint restore moves to `capabilities/pqc_migration/rollback.ts`; `migration/rollback/index.ts` becomes a compatibility re-export. Guidance ≠ automatic restore; restore ≠ production cutover; never auto-delete legacy material. Façade surfaces `rollbackGuidance` only. **IR PASS** on `8afdd51`.

## B50 follow-on (TX-P5-PQM eighth leaf extract — `validation`)

`TX-P5-PQM` / `TX-B50-001` — eighth reversible PQM leaf extract: SoT for hybrid round-trip validation proof moves to `capabilities/pqc_migration/validation.ts`; `migration/validation/index.ts` becomes a compatibility re-export. Proof ≠ production cutover / migrate authorization. `suite.ts` remains under `migration/validation/`. **IR PASS** on `8c1fa06`.

## B51 follow-on (TX-P5-PQM ninth leaf extract — `recovery`)

`TX-P5-PQM` / `TX-B51-001` — ninth reversible PQM leaf extract: SoT for recovery backup/restore drills moves to `capabilities/pqc_migration/recovery.ts`; `migration/recovery/index.ts` becomes a compatibility re-export. Lab drills ≠ production cutover; never auto-delete legacy material. Façade surfaces `verifyCheckpointRestore` only. **IR PASS** on `1919767`.

## B52 follow-on (TX-P5-PQM tenth leaf extract — `targets`)

`TX-P5-PQM` / `TX-B52-001` — tenth reversible PQM leaf extract: SoT for per-target workflow plans moves to `capabilities/pqc_migration/targets.ts`; `migration/workflows/targets.ts` becomes a compatibility re-export. Hybrid transition-only; never auto-replace production certificates; planning ≠ cutover. **IR PASS** on `80bd6a2`.

## B53 follow-on (TX-P5-PQM eleventh leaf extract — `readiness-types`)

`TX-P5-PQM` / `TX-B53-001` — eleventh reversible PQM leaf extract: SoT for readiness demo evidence type shapes moves to `capabilities/pqc_migration/readiness-types.ts`; `migration/readiness/types.ts` becomes a compatibility re-export. Types ≠ production readiness / fleet orchestration. `bind-assurance` + `run-demo` remain under `migration/readiness/`. **IR PASS** on `1d53733`.

## B54 follow-on (TX-P5-PQM twelfth leaf extract — `validation-suite`)

`TX-P5-PQM` / `TX-B54-001` — twelfth reversible PQM leaf extract: SoT for expanded validation suite moves to `capabilities/pqc_migration/validation-suite.ts`; `migration/validation/suite.ts` becomes a compatibility re-export. Lab/interop suite ≠ production cutover. Composes local validation leaf + core/infrastructure. **IR PASS** on `774e56d`.

## B55 follow-on (TX-P6-ASR first leaf extract — `errors`)

`TX-P6-ASR` / `TX-B55-001` — first reversible Assurance leaf extract: SoT for CVR domain error taxonomy moves to `capabilities/assurance/errors.ts`; `cvr/errors.ts` becomes a compatibility re-export. Error taxonomy only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. PQM clean leaves exhausted (remaining bind-assurance / estate / pilot / orchestration / execution are heavy-dep). **IR PASS** on `1aac016`.

## B56 follow-on (TX-P6-ASR second leaf extract — `ids`)

`TX-P6-ASR` / `TX-B56-001` — second reversible Assurance leaf extract: SoT for CVR stable identifiers moves to `capabilities/assurance/ids.ts`; `cvr/ids.ts` becomes a compatibility re-export. ID helpers only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. **IR PASS** on `85d5df1`.

## B57 follow-on (TX-P6-ASR third leaf extract — `state-machine`)

`TX-P6-ASR` / `TX-B57-001` — third reversible Assurance leaf extract: SoT for CVR case state-machine transition guards moves to `capabilities/assurance/state-machine.ts`; `cvr/state-machine.ts` becomes a compatibility re-export. Guards only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. Composes local `./errors` + `cvr/types` (retargeted to `./types` after B58). **IR PASS** on `44a59ff`.

## B58 follow-on (TX-P6-ASR fourth leaf extract — `types`)

`TX-P6-ASR` / `TX-B58-001` — fourth reversible Assurance leaf extract: SoT for CVR durable domain model types moves to `capabilities/assurance/types.ts`; `cvr/types.ts` becomes a compatibility re-export. Type shapes + schema version constants only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. Zero-dep leaf; state-machine retargets inward to `./types`. **IR PASS** on `50e20a7`.

## B59 follow-on (TX-P6-ASR fifth leaf extract — `history`)

`TX-P6-ASR` / `TX-B59-001` — fifth reversible Assurance leaf extract: SoT for CVR append-only decision history hash-chain moves to `capabilities/assurance/history.ts`; `cvr/history.ts` becomes a compatibility re-export. History helpers only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. Composes local `./ids` + `./types`. **IR PASS** on `4e92002`.

## B60 follow-on (TX-P6-ASR sixth leaf extract — `approval-binding`)

`TX-P6-ASR` / `TX-B60-001` — sixth reversible Assurance leaf extract: SoT for CVR plan approval ↔ assessment version binding moves to `capabilities/assurance/approval-binding.ts`; `cvr/approval-binding.ts` becomes a compatibility re-export. Binding helpers only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. Composes local `./ids` + `./types`. **IR PASS** on `a412156`.

## B61 follow-on (TX-P6-ASR seventh leaf extract — `invariants`)

`TX-P6-ASR` / `TX-B61-001` — seventh reversible Assurance leaf extract: SoT for CVR aggregate invariant checks moves to `capabilities/assurance/invariants.ts`; `cvr/invariants.ts` becomes a compatibility re-export. Invariant checks only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. Composes local `./state-machine` + `./history` + `./approval-binding` + `./errors` + `./types`. **IR PASS** on `dd189fc`.

## B62 follow-on (TX-P6-ASR eighth leaf extract — `store`)

`TX-P6-ASR` / `TX-B62-001` — eighth reversible Assurance leaf extract: SoT for CVR durable case store moves to `capabilities/assurance/store.ts`; `cvr/store.ts` becomes a compatibility re-export. Durable case persistence / lock / invariant enforcement only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. Composes local Assurance leaves + `migration/assurance` path/lock helpers (`capabilities→migration` already allowlisted). Clears former `cvr→migration` (TX-DEP-006). **IR PASS** on `1ec7e3d`.

## B63 follow-on (TX-P6-ASR ninth leaf extract — `service`)

`TX-P6-ASR` / `TX-B63-001` — ninth reversible Assurance leaf extract: SoT for CVR durable case service / lifecycle moves to `capabilities/assurance/service.ts`; `cvr/service.ts` becomes a compatibility re-export. Durable domain lifecycle only — does not weaken evidence isolation / identity / auth or rewrite assurance verdicts. Composes local Assurance leaves only. **IR PASS** on `5552b31`.

## B64 follow-on (TX-P6-ASR tenth leaf extract — `phase-3-kickoff-gate`)

`TX-P6-ASR` / `TX-B64-001` — tenth reversible Assurance leaf extract: SoT for Phase 3 kickoff readiness / authorization-gate lock moves to `capabilities/assurance/phase-3-kickoff-gate.ts`; `cvr/phase-3-kickoff-gate.ts` becomes a compatibility re-export. Kickoff readiness ≠ Phase 3 product authorization; does not emit `PHASE_3_AUTHORIZED` or reopen holds. Zero cross-package deps (node builtins only). **IR PASS** on `dc4405d`.

## B65 follow-on (TX-P6-ASR eleventh leaf extract — `phase-3-residual-disposition`)

`TX-P6-ASR` / `TX-B65-001` — eleventh reversible Assurance leaf extract: SoT for Phase 3 residual disposition honesty lock moves to `capabilities/assurance/phase-3-residual-disposition.ts`; `cvr/phase-3-residual-disposition.ts` becomes a compatibility re-export. Residual honesty ≠ Phase 3 product authorization; does not emit `PHASE_3_AUTHORIZED` or reopen holds. Composes local `./phase-3-kickoff-gate`. **IR PASS** on `49bca34`.

## B66 follow-on (TX-P6-ASR twelfth leaf extract — `phase-3-authorization`)

`TX-P6-ASR` / `TX-B66-001` — twelfth reversible Assurance leaf extract: SoT for Phase 3 product authorization lock moves to `capabilities/assurance/phase-3-authorization.ts`; `cvr/phase-3-authorization.ts` becomes a compatibility re-export. Leaf move of existing authorization SoT only — does not expand Phase 3 product scope beyond existing code, reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners. Composes local `./phase-3-kickoff-gate` + `./phase-3-residual-disposition`. **IR PASS** on `773d746`.

## B67 follow-on (TX-P7-RES first leaf extract — `maturity`)

`TX-P7-RES` / `TX-B67-001` — first reversible Resilience leaf extract: SoT for readiness maturity model moves to `capabilities/resilience_posture/maturity.ts`; `engines/risk/maturity.ts` becomes a compatibility re-export. Proposed readiness bands only — never equate with quantum security or NIST / product certification; does not reopen holds or authorize production cutover. ASR top-level clean single-file leaves exhausted; multi-file ASR packages remain deferred. **IR PASS** on `2242c07`.

## B68 follow-on (TX-P7-RES second leaf extract — `risk-engine`)

`TX-P7-RES` / `TX-B68-001` — second reversible Resilience leaf extract: SoT for Risk Assessment Engine façade moves to `capabilities/resilience_posture/risk-engine.ts`; `engines/risk/index.ts` becomes a compatibility re-export. Curated estate risk-assessment + maturity surface only — not certification / cutover / hold reopen. Assessment symbols remain PQM SoT via `migration/assessment`; maturity via local B67 leaf. Shared `risk-posture` remains shared-domain SoT. **IR PASS** on `b7fe847`.

## B69 status (TX-P7-RES clean leaves exhausted — NO_READY_LEAF)

`TX-B69-001` — **no extract**. After B68, `engines/risk/*` are thin compat only. Remaining Resilience-related SoT is shared-domain `risk-posture` (`shared/domain/policy/risk-posture.ts`); relocating it under capabilities would open forbidden `shared→capabilities` (ideal `shared` edges are `shared`-only). TX-P7-RES clean reversible single-file leaves are **exhausted**. **IR PASS** on status tip `d28a189`.

## B70 follow-on (TX-P6-ASR first multi-file directory extract — `organizational-exposure`)

`TX-P6-ASR` / `TX-B70-001` — first authorized multi-file Assurance directory extract: SoT for organizational asset matching moves to `capabilities/assurance/organizational-exposure/`; `cvr/organizational-exposure/` becomes a compatibility barrel (+ deep-path re-exports). Technical scope ≠ organizational exposure. Does not weaken evidence isolation / identity / auth, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 product scope. Cohesive directory extract — **not** a mass move. **IR PASS** on `088d4c7`.

## B71 follow-on (TX-P6-ASR second multi-file directory extract — `evidence-broker`)

`TX-P6-ASR` / `TX-B71-001` — second multi-file Assurance directory extract (smallest named deferred READY): SoT for Evidence Storage Broker moves to `capabilities/assurance/evidence-broker/`; `cvr/evidence-broker/` becomes a compatibility barrel (+ deep-path re-exports). Preserves evidence isolation; does not rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 product scope. Cohesive directory extract — **not** a mass move. **IR PASS** on `123f77e`.

## B72 follow-on (TX-P6-ASR third multi-file directory extract — `identity`)

`TX-P6-ASR` / `TX-B72-001` — third multi-file Assurance directory extract (named deferred READY): SoT for reviewer identity / authorization moves to `capabilities/assurance/identity/`; `cvr/identity/` becomes a compatibility barrel (+ deep-path re-exports). Does not weaken identity/auth gates, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 product scope. Research integrity-gate remains under `cvr/research/` (import retargeted). Cohesive directory extract — **not** a mass move. **IR PASS** on `bfd63b2`.

## B73 follow-on (TX-P6-ASR fourth multi-file directory extract — `exposure`)

`TX-P6-ASR` / `TX-B73-001` — fourth multi-file Assurance directory extract: SoT for exposure determination / risk prioritization / pipeline moves to `capabilities/assurance/exposure/`; `cvr/exposure/` becomes a compatibility barrel (+ deep-path re-exports). Technical scope ≠ organizational exposure. Does not weaken evidence isolation / identity / auth, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 product scope. Research pipeline remained under `cvr/research/` until B74 (demo import later retargeted local). Cohesive directory extract — **not** a mass move. **IR PASS** on `ae7064e`.

## B74 follow-on (TX-P6-ASR last deferred multi-file directory extract — `research`)

`TX-P6-ASR` / `TX-B74-001` — last deferred multi-file Assurance directory extract: SoT for research intelligence moves to `capabilities/assurance/research/`; `cvr/research/` becomes a compatibility barrel (+ deep-path re-exports). Does not weaken evidence isolation / identity / auth, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 product scope. Prior identity/exposure leaves retarget local `../research/` imports. Cohesive directory extract — **not** a mass move. **IR PASS** on `408d0d4`.

## B75 follow-on (TX-P5-PQM first isolatable heavy-dep leaf — `pilot`)

`TX-P5-PQM` / `TX-B75-001` — first isolatable heavy-dep PQM leaf: SoT for lab/pilot estate validation moves to `capabilities/pqc_migration/pilot.ts`; `migration/pilot/validate.ts` becomes a compatibility re-export. Smallest safely reversible among B69 ranking (pilot 120 lines vs estate/orchestration/bind-assurance/execution). Pilot ≠ production cutover / migrate authorization. Deferred deps remain under `migration/execution` + `migration/orchestration`. **IR PASS** on `66d2a09`.

## B76 follow-on (TX-P5-PQM second isolatable heavy-dep leaf — `orchestration`)

`TX-P5-PQM` / `TX-B76-001` — second isolatable heavy-dep PQM leaf: SoT for lab/dry-run orchestrator job state machine moves to `capabilities/pqc_migration/orchestration.ts`; `migration/orchestration/orchestrator.ts` becomes a compatibility re-export. Chosen over estate (discovery fan-out) and bind-assurance (assurance multi-file coupling); **execution skipped** as cutover-adjacent. Orchestration ≠ production cutover / migrate authorization; does not close production-orchestration gap. Prior recovery/pilot leaves retarget local `./orchestration`. **IR PASS** on `14355b6`.

## B77 follow-on (TX-P5-PQM third isolatable heavy-dep leaf — `estate`)

`TX-P5-PQM` / `TX-B77-001` — third isolatable heavy-dep PQM leaf: SoT for lab/representative enterprise estate coherence assessment moves to `capabilities/pqc_migration/estate.ts`; `migration/estate/assess-enterprise.ts` becomes a compatibility re-export. Chosen as next smallest safely reversible (estate 212 lines vs bind-assurance 224); **execution skipped** as cutover-adjacent. Estate ≠ production cutover / migrate authorization; does not invent ACCEPTED_RISK owners. Deferred discovery remains under `migration/discovery/`. **IR PASS** on `3f2c739`.

## B78 follow-on (TX-P5-PQM fourth isolatable heavy-dep leaf — `bind-assurance`)

`TX-P5-PQM` / `TX-B78-001` — fourth isolatable heavy-dep PQM leaf: SoT for local-first readiness→assurance demo bind moves to `capabilities/pqc_migration/bind-assurance.ts`; `migration/readiness/bind-assurance.ts` becomes a compatibility re-export. Bind ≠ production readiness / fleet orchestration / cutover / migrate authorization; does not invent ACCEPTED_RISK owners. Deferred assurance remains under `migration/assurance/`; `run-demo` stays under `migration/readiness/`. **execution skipped** as cutover-adjacent.

## B78 disposition

`TX-P5-PQM` / `TX-B78-001` — fourth isolatable heavy-dep PQM leaf (`bind-assurance`) **IR PASS** on `3f596f3`. Isolatable non-execution heavy-dep PQM leaves exhausted; execution remains cutover-adjacent deferred.

## B79 follow-on (TX-P8-APP thin apps — operator-CLI satellite route table)

`TX-P8-APP` / `TX-B79-001` — thin apps/cli follow-on: discovery-only catalog of working `cli/*.ts` satellite SoT paths under `apps/cli/operator-cli-routes.ts`. Does **not** rewrite or relocate working CLI modules. No empty `apps/api` / `apps/web` theater. No mass moves.

## B79 disposition

`TX-P8-APP` / `TX-B79-001` — thin operator-CLI satellite route table **IR PASS** on `71038ce`.

## B80 status (NO_READY_LEAF — façades + core-leaves effectively complete)

`TX-B80-001` — **no extract**. Under exclusions (execution cutover-adjacent; dual-inventory merge deferred; rename deferred; shared→capabilities forbidden), no further READY reversible leaf remains without new authorization. Façades + core reversible leaves across TX-P3…TX-P8 are **effectively complete** pending full-platform verification.

### Remaining deferred (authorize before extract)

1. Full-platform verification (not an extract)
2. `discovery/collectors/`
3. Multi-file `migration/assurance/`
4. Model A `migration/discovery/*` (ADR 0002 sensitivity)
5. `migration/readiness/run-demo.ts` / `migration/e2e/lifecycle.ts` (execution-coupled harnesses)
6. `migration/execution/` (cutover-adjacent)
7. Shared `risk-posture` relocate (forbidden edge)
8. Dual-inventory merge / product rename

## B80 disposition

`TX-B80-001` — NO_READY_LEAF status **IR PASS** on `3067be5`.

## B81 follow-on (full-platform verification)

`TX-B81-001` — full-platform verification of façades + core reversible leaves (B01–B79): boundaries · full test suite · honesty/hold checks · capability façade smoke · ledger milestone. No extract. Product not renamed to `cri`. Holds unchanged.

## Next authorized slice (after B81 IR)

Deferred heavy packages still require coordinator authorization (discovery collectors / migration assurance multi-file / Model A discovery / execution / merge / rename). Prefer product/platform work outside transform leaf extracts only if authorized. Holds unchanged.

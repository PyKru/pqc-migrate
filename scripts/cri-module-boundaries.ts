/**
 * CRI-TRANSFORM-01 — architectural boundary contracts (B01+) + shared SoT registry.
 *
 * Machine-checkable ownership + import-direction rules for the current
 * monolithic layout. B02 seeds `shared/domain/evidence/` (non-empty contracts);
 * inventory unification and mass moves remain deferred.
 *
 * Run via: `npx tsx scripts/cri-module-boundaries.ts`
 * Enforced by: `tests/unit/cri-transform/module-boundaries.test.ts`
 */

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CRI_TRANSFORM_BOUNDARY_SLICE = "CRI-TRANSFORM-01-B01" as const;
export const CRI_TRANSFORM_SHARED_DOMAIN_SLICE = "CRI-TRANSFORM-01-B02" as const;
export const CRI_TRANSFORM_PARAMETER_IDENTITY_SLICE = "CRI-TRANSFORM-01-B03" as const;
export const CRI_TRANSFORM_INVENTORY_IDENTITY_SLICE = "CRI-TRANSFORM-01-B04" as const;
export const CRI_TRANSFORM_EVIDENCE_PROVENANCE_SLICE = "CRI-TRANSFORM-01-B05" as const;
export const CRI_TRANSFORM_STANDARDS_REGISTRY_SLICE = "CRI-TRANSFORM-01-B06" as const;
export const CRI_TRANSFORM_AUTHORIZATION_SLICE = "CRI-TRANSFORM-01-B07" as const;
export const CRI_TRANSFORM_RISK_POSTURE_SLICE = "CRI-TRANSFORM-01-B08" as const;
export const CRI_TRANSFORM_HYBRID_COMPOSITION_SLICE = "CRI-TRANSFORM-01-B09" as const;
export const CRI_TRANSFORM_MIGRATION_PHASE_SLICE = "CRI-TRANSFORM-01-B10" as const;
export const CRI_TRANSFORM_TRUST_CLASS_CONSUMER_SLICE =
  "CRI-TRANSFORM-01-B11" as const;
export const CRI_TRANSFORM_RI_EXTRACTION_SLICE = "CRI-TRANSFORM-01-B12" as const;
export const CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE =
  "CRI-TRANSFORM-01-B13" as const;
export const CRI_TRANSFORM_PQM_EXTRACTION_SLICE = "CRI-TRANSFORM-01-B14" as const;
export const CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE =
  "CRI-TRANSFORM-01-B15" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE =
  "CRI-TRANSFORM-01-B55" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE =
  "CRI-TRANSFORM-01-B56" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE =
  "CRI-TRANSFORM-01-B57" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE =
  "CRI-TRANSFORM-01-B58" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE =
  "CRI-TRANSFORM-01-B59" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE =
  "CRI-TRANSFORM-01-B60" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE =
  "CRI-TRANSFORM-01-B61" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE =
  "CRI-TRANSFORM-01-B62" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE =
  "CRI-TRANSFORM-01-B63" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE =
  "CRI-TRANSFORM-01-B64" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE =
  "CRI-TRANSFORM-01-B65" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE =
  "CRI-TRANSFORM-01-B66" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE =
  "CRI-TRANSFORM-01-B70" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE =
  "CRI-TRANSFORM-01-B71" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE =
  "CRI-TRANSFORM-01-B72" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE =
  "CRI-TRANSFORM-01-B73" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE =
  "CRI-TRANSFORM-01-B74" as const;
export const CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE =
  "CRI-TRANSFORM-01-B16" as const;
export const CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE =
  "CRI-TRANSFORM-01-B67" as const;
export const CRI_TRANSFORM_RESILIENCE_LEAF_RISK_ENGINE_SLICE =
  "CRI-TRANSFORM-01-B68" as const;
export const CRI_TRANSFORM_APPS_CLI_SLICE = "CRI-TRANSFORM-01-B17" as const;
export const CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE =
  "CRI-TRANSFORM-01-B79" as const;
export const CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE =
  "CRI-TRANSFORM-01-B18" as const;
export const CRI_TRANSFORM_RI_LEAF_IDS_SLICE = "CRI-TRANSFORM-01-B19" as const;
export const CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE =
  "CRI-TRANSFORM-01-B20" as const;
export const CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE =
  "CRI-TRANSFORM-01-B21" as const;
export const CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE =
  "CRI-TRANSFORM-01-B22" as const;
export const CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE =
  "CRI-TRANSFORM-01-B23" as const;
export const CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE =
  "CRI-TRANSFORM-01-B24" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE =
  "CRI-TRANSFORM-01-B25" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE =
  "CRI-TRANSFORM-01-B26" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE =
  "CRI-TRANSFORM-01-B27" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE =
  "CRI-TRANSFORM-01-B28" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE =
  "CRI-TRANSFORM-01-B29" as const;
export const CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE =
  "CRI-TRANSFORM-01-B30" as const;
export const CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE =
  "CRI-TRANSFORM-01-B31" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE =
  "CRI-TRANSFORM-01-B32" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE =
  "CRI-TRANSFORM-01-B33" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE =
  "CRI-TRANSFORM-01-B34" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE =
  "CRI-TRANSFORM-01-B35" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE =
  "CRI-TRANSFORM-01-B36" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE =
  "CRI-TRANSFORM-01-B37" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE =
  "CRI-TRANSFORM-01-B38" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE =
  "CRI-TRANSFORM-01-B39" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE =
  "CRI-TRANSFORM-01-B40" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE =
  "CRI-TRANSFORM-01-B41" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE =
  "CRI-TRANSFORM-01-B42" as const;
export const CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE =
  "CRI-TRANSFORM-01-B43" as const;
export const CRI_TRANSFORM_PQM_LEAF_DESTINATION_PROFILE_SLICE =
  "CRI-TRANSFORM-01-B44" as const;
export const CRI_TRANSFORM_PQM_LEAF_HISTORICAL_PLAYBOOK_SLICE =
  "CRI-TRANSFORM-01-B45" as const;
export const CRI_TRANSFORM_PQM_LEAF_PLANNING_SLICE =
  "CRI-TRANSFORM-01-B46" as const;
export const CRI_TRANSFORM_PQM_LEAF_DEPENDENCY_MAP_SLICE =
  "CRI-TRANSFORM-01-B47" as const;
export const CRI_TRANSFORM_PQM_LEAF_INVENTORY_IDENTITY_SLICE =
  "CRI-TRANSFORM-01-B48" as const;
export const CRI_TRANSFORM_PQM_LEAF_ROLLBACK_SLICE =
  "CRI-TRANSFORM-01-B49" as const;
export const CRI_TRANSFORM_PQM_LEAF_VALIDATION_SLICE =
  "CRI-TRANSFORM-01-B50" as const;
export const CRI_TRANSFORM_PQM_LEAF_RECOVERY_SLICE =
  "CRI-TRANSFORM-01-B51" as const;
export const CRI_TRANSFORM_PQM_LEAF_TARGETS_SLICE =
  "CRI-TRANSFORM-01-B52" as const;
export const CRI_TRANSFORM_PQM_LEAF_READINESS_TYPES_SLICE =
  "CRI-TRANSFORM-01-B53" as const;
export const CRI_TRANSFORM_PQM_LEAF_VALIDATION_SUITE_SLICE =
  "CRI-TRANSFORM-01-B54" as const;
export const CRI_TRANSFORM_PQM_LEAF_PILOT_SLICE =
  "CRI-TRANSFORM-01-B75" as const;
export const CRI_TRANSFORM_PQM_LEAF_ORCHESTRATION_SLICE =
  "CRI-TRANSFORM-01-B76" as const;
export const CRI_TRANSFORM_PQM_LEAF_ESTATE_SLICE =
  "CRI-TRANSFORM-01-B77" as const;
export const CRI_TRANSFORM_PQM_LEAF_BIND_ASSURANCE_SLICE =
  "CRI-TRANSFORM-01-B78" as const;

/** Cross-package import edge count at Phase 0 / pre-`shared` baseline (IR L-01/L-03). */
export const PHASE0_CROSS_PACKAGE_EDGE_COUNT = 352 as const;

/** Top-level packages considered for boundary enforcement. */
export const BOUNDARY_PACKAGES = [
  "cli",
  "core",
  "cri",
  "cvr",
  "capabilities",
  "discovery",
  "engines",
  "infrastructure",
  "integrations",
  "intelligence",
  "migration",
  "shared",
  "src",
  "scripts",
  "bench",
  "benchmarks",
  "apps",
] as const;

export type BoundaryPackage = (typeof BOUNDARY_PACKAGES)[number];

export type CriCapability =
  | "CRI-RI"
  | "CRI-PQM"
  | "CRI-Discovery"
  | "CRI-Assurance"
  | "platform"
  | "shared-candidate"
  | "apps"
  | "tooling";

export type Maturity =
  | "IMPLEMENTED"
  | "PARTIALLY_IMPLEMENTED"
  | "EXPERIMENTAL"
  | "DOCUMENTED_ONLY"
  | "PROPOSED"
  | "BLOCKED"
  | "NOT_AUTHORIZED";

export interface PackageOwnership {
  package: BoundaryPackage;
  capability: CriCapability;
  responsibility: string;
  maturity: Maturity;
  evidence: string[];
}

/**
 * Evidence-backed ownership map (Phase 0 → Phase 1).
 * Maturity reflects tip HEAD behavior, not aspirational diagrams.
 */
export const PACKAGE_OWNERSHIP: readonly PackageOwnership[] = [
  {
    package: "cri",
    capability: "CRI-RI",
    responsibility:
      "Parameter-aware shared research model, applicability, impact, diversity/hybrid/agility analyses, CRI authorization gates. Primary TX-P3-RI SoT; B18–B31 extracted leaves (errors, ids, operator-auth, broker-custody-receipt, classification-consistency, controlled-pilot-acceptance, eng17-ir-limitations, cri-03-authorization, cri-04-authorization, cri-05-authorization, cri-00-residual-disposition, cri-00-org-disposition-scaffolding, ingest-scale-authorization-gate, external-hold-scaffolding) → capabilities/ri with compat re-exports here.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: [
      "cri/types.ts",
      "cri/parameter-identity.ts",
      "cri/pipeline.ts",
      "cri/applicability.ts",
      "cri/errors.ts",
      "cri/ids.ts",
      "cri/operator-auth.ts",
      "cri/broker-custody-receipt.ts",
      "capabilities/ri/errors.ts",
      "capabilities/ri/ids.ts",
      "capabilities/ri/operator-auth.ts",
      "capabilities/ri/broker-custody-receipt.ts",
      "capabilities/ri/classification-consistency.ts",
      "capabilities/ri/controlled-pilot-acceptance.ts",
      "capabilities/ri/eng17-ir-limitations.ts",
      "capabilities/ri/cri-03-authorization.ts",
      "capabilities/ri/cri-04-authorization.ts",
      "capabilities/ri/cri-05-authorization.ts",
      "capabilities/ri/cri-00-residual-disposition.ts",
      "capabilities/ri/cri-00-org-disposition-scaffolding.ts",
      "capabilities/ri/ingest-scale-authorization-gate.ts",
      "capabilities/ri/external-hold-scaffolding.ts",
      "cri/classification-consistency.ts",
      "cri/controlled-pilot-acceptance.ts",
      "cri/eng17-ir-limitations.ts",
      "cri/cri-03-authorization.ts",
      "cri/cri-04-authorization.ts",
      "cri/cri-05-authorization.ts",
      "cri/cri-00-residual-disposition.ts",
      "cri/cri-00-org-disposition-scaffolding.ts",
      "cri/ingest-scale-authorization-gate.ts",
      "cri/external-hold-scaffolding.ts",
      "tests/unit/cri/",
    ],
  },
  {
    package: "capabilities",
    capability: "CRI-RI",
    responsibility:
      "Capability extraction façades: ri, discovery, pqc_migration, assurance, resilience_posture. B18–B31: reversible leaves under capabilities/ri; B32–B42: discovery leaves with discovery/ compat re-exports; B43–B54 + B75–B78: PQM leaves with migration/ compat re-exports (B75–B78 heavy-dep: pilot, orchestration, estate, bind-assurance); B55–B66: Assurance leaves with cvr/ compat re-exports; B70–B74: Assurance organizational-exposure + evidence-broker + identity + exposure + research directory extracts with cvr/ compat barrels; B67–B68: Resilience maturity + risk-engine leaves with engines/ compat re-exports; no mass moves.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: [
      "capabilities/ri/boundary.ts",
      "capabilities/ri/index.ts",
      "capabilities/ri/errors.ts",
      "capabilities/ri/ids.ts",
      "capabilities/ri/operator-auth.ts",
      "capabilities/ri/broker-custody-receipt.ts",
      "capabilities/ri/classification-consistency.ts",
      "capabilities/ri/controlled-pilot-acceptance.ts",
      "capabilities/ri/eng17-ir-limitations.ts",
      "capabilities/ri/cri-03-authorization.ts",
      "capabilities/ri/cri-04-authorization.ts",
      "capabilities/ri/cri-05-authorization.ts",
      "capabilities/ri/cri-00-residual-disposition.ts",
      "capabilities/ri/cri-00-org-disposition-scaffolding.ts",
      "capabilities/ri/ingest-scale-authorization-gate.ts",
      "capabilities/ri/external-hold-scaffolding.ts",
      "cri/errors.ts",
      "cri/ids.ts",
      "cri/operator-auth.ts",
      "cri/broker-custody-receipt.ts",
      "cri/classification-consistency.ts",
      "cri/controlled-pilot-acceptance.ts",
      "cri/eng17-ir-limitations.ts",
      "cri/cri-03-authorization.ts",
      "cri/cri-04-authorization.ts",
      "cri/cri-05-authorization.ts",
      "cri/cri-00-residual-disposition.ts",
      "cri/cri-00-org-disposition-scaffolding.ts",
      "cri/ingest-scale-authorization-gate.ts",
      "cri/external-hold-scaffolding.ts",
      "capabilities/discovery/boundary.ts",
      "capabilities/discovery/index.ts",
      "capabilities/discovery/safe-fs.ts",
      "discovery/safe-fs.ts",
      "capabilities/discovery/confidence.ts",
      "discovery/confidence.ts",
      "capabilities/discovery/prioritize.ts",
      "discovery/prioritize.ts",
      "capabilities/discovery/classify.ts",
      "discovery/classify.ts",
      "capabilities/discovery/scope.ts",
      "discovery/scope.ts",
      "capabilities/discovery/identity.ts",
      "discovery/identity.ts",
      "capabilities/discovery/tls-semantics.ts",
      "discovery/tls-semantics.ts",
      "capabilities/discovery/inventory-custody.ts",
      "discovery/inventory-custody.ts",
      "capabilities/discovery/orchestrator.ts",
      "discovery/orchestrator.ts",
      "capabilities/discovery/types.ts",
      "discovery/types.ts",
      "capabilities/discovery/cbom-bridge.ts",
      "discovery/cbom-bridge.ts",
      "capabilities/pqc_migration/boundary.ts",
      "capabilities/pqc_migration/index.ts",
      "capabilities/pqc_migration/assessment.ts",
      "migration/assessment/index.ts",
      "capabilities/pqc_migration/destination-profile.ts",
      "migration/planning/destination-profile.ts",
      "capabilities/pqc_migration/historical-playbook.ts",
      "migration/planning/historical-playbook.ts",
      "capabilities/pqc_migration/planning.ts",
      "migration/planning/index.ts",
      "capabilities/pqc_migration/dependency-map.ts",
      "migration/planning/dependency-map.ts",
      "capabilities/pqc_migration/inventory-identity.ts",
      "migration/discovery/inventory-identity.ts",
      "capabilities/pqc_migration/rollback.ts",
      "migration/rollback/index.ts",
      "capabilities/pqc_migration/validation.ts",
      "migration/validation/index.ts",
      "capabilities/pqc_migration/recovery.ts",
      "migration/recovery/index.ts",
      "capabilities/pqc_migration/targets.ts",
      "migration/workflows/targets.ts",
      "capabilities/pqc_migration/readiness-types.ts",
      "migration/readiness/types.ts",
      "capabilities/pqc_migration/validation-suite.ts",
      "migration/validation/suite.ts",
      "capabilities/pqc_migration/pilot.ts",
      "migration/pilot/validate.ts",
      "capabilities/pqc_migration/orchestration.ts",
      "migration/orchestration/orchestrator.ts",
      "capabilities/pqc_migration/estate.ts",
      "migration/estate/assess-enterprise.ts",
      "capabilities/pqc_migration/bind-assurance.ts",
      "migration/readiness/bind-assurance.ts",
      "capabilities/assurance/boundary.ts",
      "capabilities/assurance/index.ts",
      "capabilities/assurance/errors.ts",
      "cvr/errors.ts",
      "capabilities/assurance/ids.ts",
      "cvr/ids.ts",
      "capabilities/assurance/state-machine.ts",
      "cvr/state-machine.ts",
      "capabilities/assurance/types.ts",
      "cvr/types.ts",
      "capabilities/assurance/history.ts",
      "cvr/history.ts",
      "capabilities/assurance/approval-binding.ts",
      "cvr/approval-binding.ts",
      "capabilities/assurance/invariants.ts",
      "cvr/invariants.ts",
      "capabilities/assurance/store.ts",
      "cvr/store.ts",
      "capabilities/assurance/service.ts",
      "cvr/service.ts",
      "capabilities/assurance/phase-3-kickoff-gate.ts",
      "cvr/phase-3-kickoff-gate.ts",
      "capabilities/assurance/phase-3-residual-disposition.ts",
      "cvr/phase-3-residual-disposition.ts",
      "capabilities/assurance/phase-3-authorization.ts",
      "cvr/phase-3-authorization.ts",
      "capabilities/assurance/organizational-exposure/",
      "cvr/organizational-exposure/",
      "capabilities/assurance/evidence-broker/",
      "cvr/evidence-broker/",
      "capabilities/assurance/identity/",
      "cvr/identity/",
      "capabilities/assurance/exposure/",
      "cvr/exposure/",
      "capabilities/assurance/research/",
      "cvr/research/",
      "capabilities/resilience_posture/boundary.ts",
      "capabilities/resilience_posture/index.ts",
      "capabilities/resilience_posture/maturity.ts",
      "engines/risk/maturity.ts",
      "capabilities/resilience_posture/risk-engine.ts",
      "engines/risk/index.ts",
      "tests/unit/cri-transform/ri-capability-facade.test.ts",
      "tests/unit/cri-transform/ri-leaf-errors-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-ids-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-operator-auth-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-broker-custody-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-classification-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-controlled-pilot-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-eng17-ir-limitations-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri03-auth-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri04-auth-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri05-auth-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri00-disposition-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri00-org-disp-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-ingest-scale-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-external-hold-extract.test.ts",
      "tests/unit/cri-transform/discovery-capability-facade.test.ts",
      "tests/unit/cri-transform/discovery-leaf-safe-fs-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-confidence-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-prioritize-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-classify-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-scope-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-identity-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-tls-semantics-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-inventory-custody-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-orchestrator-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-types-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-cbom-bridge-extract.test.ts",
      "tests/unit/cri-transform/pqm-capability-facade.test.ts",
      "tests/unit/cri-transform/pqm-leaf-assessment-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-destination-profile-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-historical-playbook-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-planning-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-dependency-map-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-inventory-identity-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-rollback-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-validation-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-recovery-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-targets-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-readiness-types-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-validation-suite-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-pilot-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-orchestration-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-estate-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-bind-assurance-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-errors-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-ids-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-state-machine-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-types-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-history-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-approval-binding-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-invariants-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-store-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-service-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-phase3-kickoff-gate-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-phase3-residual-disposition-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-phase3-authorization-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-organizational-exposure-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-evidence-broker-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-identity-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-exposure-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-research-extract.test.ts",
      "tests/unit/cri-transform/assurance-capability-facade.test.ts",
      "tests/unit/cri-transform/resilience-posture-facade.test.ts",
      "tests/unit/cri-transform/res-leaf-maturity-extract.test.ts",
      "tests/unit/cri-transform/res-leaf-risk-engine-extract.test.ts",
    ],
  },
  {
    package: "intelligence",
    capability: "CRI-RI",
    responsibility:
      "Research ingest/normalize/match/exposure/recommend orchestration (CVR-adjacent intelligence path).",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: ["intelligence/orchestrator.ts", "intelligence/types.ts", "tests/unit/intelligence/"],
  },
  {
    package: "cvr",
    capability: "CRI-Assurance",
    responsibility:
      "CVR research pipeline, identity/authn, evidence broker, organizational exposure gates; trust-boundary critical.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: [
      "cvr/research/",
      "capabilities/assurance/research/",
      "cvr/identity/",
      "capabilities/assurance/identity/",
      "cvr/evidence-broker/",
      "capabilities/assurance/evidence-broker/",
      "cvr/errors.ts",
      "capabilities/assurance/errors.ts",
      "cvr/ids.ts",
      "capabilities/assurance/ids.ts",
      "cvr/state-machine.ts",
      "capabilities/assurance/state-machine.ts",
      "cvr/types.ts",
      "capabilities/assurance/types.ts",
      "cvr/history.ts",
      "capabilities/assurance/history.ts",
      "cvr/approval-binding.ts",
      "capabilities/assurance/approval-binding.ts",
      "cvr/invariants.ts",
      "capabilities/assurance/invariants.ts",
      "cvr/store.ts",
      "capabilities/assurance/store.ts",
      "cvr/service.ts",
      "capabilities/assurance/service.ts",
      "cvr/phase-3-kickoff-gate.ts",
      "capabilities/assurance/phase-3-kickoff-gate.ts",
      "cvr/phase-3-residual-disposition.ts",
      "capabilities/assurance/phase-3-residual-disposition.ts",
      "cvr/phase-3-authorization.ts",
      "capabilities/assurance/phase-3-authorization.ts",
      "cvr/organizational-exposure/",
      "capabilities/assurance/organizational-exposure/",
      "cvr/exposure/",
      "capabilities/assurance/exposure/",
      "docs/evidence/external/ASSURANCE-BOUNDARY.md",
    ],
  },
  {
    package: "discovery",
    capability: "CRI-Discovery",
    responsibility:
      "Multi-collector inventory model (Model B / CBOM-oriented CryptographicAsset graph).",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: [
      "discovery/types.ts",
      "discovery/orchestrator.ts",
      "discovery/safe-fs.ts",
      "capabilities/discovery/safe-fs.ts",
      "discovery/confidence.ts",
      "capabilities/discovery/confidence.ts",
      "discovery/prioritize.ts",
      "capabilities/discovery/prioritize.ts",
      "discovery/classify.ts",
      "capabilities/discovery/classify.ts",
      "discovery/scope.ts",
      "capabilities/discovery/scope.ts",
      "discovery/identity.ts",
      "capabilities/discovery/identity.ts",
      "discovery/tls-semantics.ts",
      "capabilities/discovery/tls-semantics.ts",
      "discovery/inventory-custody.ts",
      "capabilities/discovery/inventory-custody.ts",
      "discovery/orchestrator.ts",
      "capabilities/discovery/orchestrator.ts",
      "discovery/types.ts",
      "capabilities/discovery/types.ts",
      "discovery/cbom-bridge.ts",
      "capabilities/discovery/cbom-bridge.ts",
      "discovery/collectors/",
      "tests/unit/discovery.test.ts",
      "tests/unit/discovery-engine/",
      "tests/unit/cri-transform/discovery-leaf-safe-fs-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-confidence-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-prioritize-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-classify-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-scope-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-identity-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-tls-semantics-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-inventory-custody-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-orchestrator-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-types-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-cbom-bridge-extract.test.ts",
    ],
  },
  {
    package: "shared",
    capability: "shared-candidate",
    responsibility:
      "Shared domain contracts (B02: evidence references + assurance-boundary SoT). Must not import capability packages.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: [
      "shared/domain/evidence/assurance-boundary.ts",
      "shared/domain/evidence/references.ts",
      "shared/domain/cryptography/parameter-identity.ts",
      "shared/domain/assets/inventory-identity.ts",
      "shared/domain/assets/inventory-reconciliation.ts",
      "shared/domain/evidence/provenance.ts",
      "shared/domain/standards/registry.ts",
      "shared/domain/policy/authorization.ts",
      "shared/domain/policy/risk-posture.ts",
      "shared/domain/cryptography/hybrid-composition.ts",
      "shared/domain/policy/migration-phase.ts",
      "shared/domain/evidence/trust-class.ts",
      "capabilities/ri/boundary.ts",
      "capabilities/ri/errors.ts",
      "capabilities/ri/ids.ts",
      "capabilities/ri/operator-auth.ts",
      "capabilities/ri/broker-custody-receipt.ts",
      "capabilities/ri/classification-consistency.ts",
      "capabilities/ri/controlled-pilot-acceptance.ts",
      "capabilities/ri/eng17-ir-limitations.ts",
      "capabilities/ri/cri-03-authorization.ts",
      "capabilities/ri/cri-04-authorization.ts",
      "capabilities/ri/cri-05-authorization.ts",
      "capabilities/ri/cri-00-residual-disposition.ts",
      "capabilities/ri/cri-00-org-disposition-scaffolding.ts",
      "capabilities/ri/ingest-scale-authorization-gate.ts",
      "capabilities/ri/external-hold-scaffolding.ts",
      "capabilities/discovery/boundary.ts",
      "capabilities/pqc_migration/boundary.ts",
      "capabilities/assurance/boundary.ts",
      "capabilities/resilience_posture/boundary.ts",
      "docs/adr/0002-dual-inventory-sot.md",
      "tests/unit/cri-transform/shared-domain-evidence.test.ts",
      "tests/unit/cri-transform/parameter-identity.test.ts",
      "tests/unit/cri-transform/inventory-identity.test.ts",
      "tests/unit/cri-transform/inventory-reconciliation.test.ts",
      "tests/unit/cri-transform/evidence-provenance.test.ts",
      "tests/unit/cri-transform/standards-registry.test.ts",
      "tests/unit/cri-transform/authorization-decision.test.ts",
      "tests/unit/cri-transform/risk-posture.test.ts",
      "tests/unit/cri-transform/hybrid-composition.test.ts",
      "tests/unit/cri-transform/migration-phase.test.ts",
      "tests/unit/cri-transform/trust-class-consumers.test.ts",
      "tests/unit/cri-transform/ri-capability-facade.test.ts",
      "tests/unit/cri-transform/ri-leaf-errors-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-ids-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-operator-auth-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-broker-custody-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-classification-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-controlled-pilot-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-eng17-ir-limitations-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri03-auth-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri04-auth-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri05-auth-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri00-disposition-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-cri00-org-disp-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-ingest-scale-extract.test.ts",
      "tests/unit/cri-transform/ri-leaf-external-hold-extract.test.ts",
      "tests/unit/cri-transform/discovery-capability-facade.test.ts",
      "tests/unit/cri-transform/discovery-leaf-safe-fs-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-confidence-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-prioritize-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-classify-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-scope-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-identity-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-tls-semantics-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-inventory-custody-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-orchestrator-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-types-extract.test.ts",
      "tests/unit/cri-transform/discovery-leaf-cbom-bridge-extract.test.ts",
      "tests/unit/cri-transform/pqm-capability-facade.test.ts",
      "tests/unit/cri-transform/pqm-leaf-assessment-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-destination-profile-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-historical-playbook-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-planning-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-dependency-map-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-inventory-identity-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-rollback-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-validation-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-recovery-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-targets-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-readiness-types-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-validation-suite-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-pilot-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-orchestration-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-estate-extract.test.ts",
      "tests/unit/cri-transform/pqm-leaf-bind-assurance-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-errors-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-ids-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-state-machine-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-types-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-history-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-approval-binding-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-invariants-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-store-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-service-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-phase3-kickoff-gate-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-phase3-residual-disposition-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-phase3-authorization-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-organizational-exposure-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-evidence-broker-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-identity-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-exposure-extract.test.ts",
      "tests/unit/cri-transform/asr-leaf-research-extract.test.ts",
      "tests/unit/cri-transform/assurance-capability-facade.test.ts",
      "tests/unit/cri-transform/resilience-posture-facade.test.ts",
      "tests/unit/cri-transform/res-leaf-maturity-extract.test.ts",
      "tests/unit/cri-transform/res-leaf-risk-engine-extract.test.ts",
    ],
  },
  {
    package: "migration",
    capability: "CRI-PQM",
    responsibility:
      "Estate discovery Model A, assessment, planning, execution, rollback, migration assurance verify/lock.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: [
      "migration/discovery/",
      "migration/discovery/inventory-identity.ts",
      "capabilities/pqc_migration/inventory-identity.ts",
      "migration/rollback/",
      "capabilities/pqc_migration/rollback.ts",
      "migration/validation/",
      "capabilities/pqc_migration/validation.ts",
      "migration/recovery/",
      "capabilities/pqc_migration/recovery.ts",
      "migration/workflows/",
      "capabilities/pqc_migration/targets.ts",
      "migration/readiness/",
      "capabilities/pqc_migration/readiness-types.ts",
      "migration/validation/suite.ts",
      "capabilities/pqc_migration/validation-suite.ts",
      "migration/pilot/validate.ts",
      "capabilities/pqc_migration/pilot.ts",
      "migration/orchestration/orchestrator.ts",
      "capabilities/pqc_migration/orchestration.ts",
      "migration/estate/assess-enterprise.ts",
      "capabilities/pqc_migration/estate.ts",
      "migration/readiness/bind-assurance.ts",
      "capabilities/pqc_migration/bind-assurance.ts",
      "migration/assessment/",
      "migration/assessment/index.ts",
      "capabilities/pqc_migration/assessment.ts",
      "migration/planning/destination-profile.ts",
      "capabilities/pqc_migration/destination-profile.ts",
      "migration/planning/historical-playbook.ts",
      "capabilities/pqc_migration/historical-playbook.ts",
      "migration/planning/index.ts",
      "capabilities/pqc_migration/planning.ts",
      "migration/planning/dependency-map.ts",
      "capabilities/pqc_migration/dependency-map.ts",
      "migration/planning/",
      "migration/assurance/",
      "tests/unit/cri-transform/pqm-leaf-assessment-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-destination-profile-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-historical-playbook-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-planning-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-dependency-map-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-inventory-identity-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-rollback-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-validation-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-recovery-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-targets-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-readiness-types-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-validation-suite-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-pilot-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-orchestration-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-estate-extract.test.ts",
    "tests/unit/cri-transform/pqm-leaf-bind-assurance-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-errors-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-ids-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-state-machine-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-types-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-history-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-approval-binding-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-invariants-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-store-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-service-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-phase3-kickoff-gate-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-phase3-residual-disposition-extract.test.ts",
    "tests/unit/cri-transform/asr-leaf-phase3-authorization-extract.test.ts",
    ],
  },
  {
    package: "engines",
    capability: "platform",
    responsibility: "Thin seven-engine facades re-exporting core/migration/discovery/infrastructure.",
    maturity: "IMPLEMENTED",
    evidence: ["engines/index.ts", "engines/discovery/index.ts"],
  },
  {
    package: "core",
    capability: "platform",
    responsibility:
      "Crypto providers, policy, RBAC, reporting, interop/CBOM, evidence package helpers, algorithm registry.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: ["core/crypto/", "core/policy-engine/", "core/rbac/", "core/evidence/", "core/interop/"],
  },
  {
    package: "infrastructure",
    capability: "CRI-Discovery",
    responsibility: "TLS/SSH/cert/DB/cloud collectors feeding discovery/assessment.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: ["infrastructure/tls/", "infrastructure/certificates/", "infrastructure/cloud/"],
  },
  {
    package: "apps",
    capability: "apps",
    responsibility:
      "Thin application entries (B17: apps/cli routes via capability façades; B79: operator-CLI satellite SoT route table; legacy cli/ remains working CLI SoT). No empty apps/api or apps/web theater.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: [
      "apps/cli/boundary.ts",
      "apps/cli/index.ts",
      "apps/cli/operator-cli-routes.ts",
      "tests/unit/cri-transform/apps-cli-operator-routes.test.ts",
      "tests/unit/cri-transform/apps-cli-thin-entry.test.ts",
    ],
  },
  {
    package: "cli",
    capability: "apps",
    responsibility:
      "Working operator CLI SoT (`pqc`, cvr, cri subcommands + satellite modules). Remains SoT under TX-P8-APP thin apps/cli entry + B79 route catalog.",
    maturity: "IMPLEMENTED",
    evidence: ["cli/pqc-migrate.ts", "package.json", "apps/cli/boundary.ts"],
  },
  {
    package: "src",
    capability: "apps",
    responsibility: "Next.js dashboard + HTTP API routes.",
    maturity: "PARTIALLY_IMPLEMENTED",
    evidence: ["src/app/page.tsx", "src/app/api/"],
  },
  {
    package: "scripts",
    capability: "tooling",
    responsibility: "Demos, evidence packaging, estate/pilot harnesses, boundary checker.",
    maturity: "IMPLEMENTED",
    evidence: ["scripts/", "package.json"],
  },
  {
    package: "integrations",
    capability: "platform",
    responsibility: "Language/runtime integration adapters (thin).",
    maturity: "EXPERIMENTAL",
    evidence: ["integrations/"],
  },
  {
    package: "bench",
    capability: "tooling",
    responsibility:
      "Benchmark workload harnesses (BENCH-03/04 expansion NOT_AUTHORIZED under CRI-TRANSFORM-01).",
    maturity: "NOT_AUTHORIZED",
    evidence: ["bench/", "docs/bench-03/", "docs/bench-04/"],
  },
  {
    package: "benchmarks",
    capability: "tooling",
    responsibility: "Local micro-benchmark runner.",
    maturity: "EXPERIMENTAL",
    evidence: ["benchmarks/run.ts"],
  },
] as const;

export interface SharedDomainSot {
  concept: string;
  path: string;
  symbols: string[];
  notes: string;
  /** Future target under shared/domain — documented only; not created in B01. */
  targetHint: string;
}

/**
 * Shared-domain readiness registry: name SoT files without moving them.
 * Dual inventory (Model A vs B) is an explicit interim honesty rule.
 */
export const SHARED_DOMAIN_SOT: readonly SharedDomainSot[] = [
  {
    concept: "pqm-discovery-asset (Model A)",
    path: "migration/discovery/types.ts",
    symbols: ["DiscoveredDependency", "DiscoveryReport", "AssetType", "ConfidenceLevel"],
    notes: "SoT for Posture/PQM estate inventory until unification grant.",
    targetHint: "shared/domain/assets/ (future; deferred)",
  },
  {
    concept: "collector-inventory-asset (Model B)",
    path: "capabilities/discovery/types.ts",
    symbols: [
      "CryptographicAsset",
      "DiscoveryRunResult",
      "DiscoveryEvidence",
      "DISCOVERY_SCHEMA_VERSION",
    ],
    notes:
      "SoT for CBOM/collector inventory (B41 leaf); discovery/types.ts is compatibility re-export only. Do not silently merge with Model A.",
    targetHint: "shared/domain/assets/ (future; deferred)",
  },
  {
    concept: "research-parameter-model",
    path: "cri/types.ts",
    symbols: ["Algorithm", "ParameterSet", "ResearchClaim", "EvidenceItem", "CRI_SRM_SCHEMA_VERSION"],
    notes: "CRI-RI parameter-aware research model; shared-candidate for platform.",
    targetHint: "shared/domain/cryptography/",
  },
  {
    concept: "evidence-package",
    path: "core/evidence/package.ts",
    symbols: ["buildEvidencePackage", "verifyEvidencePackage"],
    notes: "Platform evidence packaging; currently couples into migration (allowlisted).",
    targetHint: "platform/evidence/ + shared/domain/evidence/",
  },
  {
    concept: "assurance-boundary-disclaimer",
    path: "shared/domain/evidence/assurance-boundary.ts",
    symbols: ["ASSURANCE_BOUNDARY_DISCLAIMER"],
    notes:
      "CVR/assurance trust-boundary string; must not weaken. core/interop/external/assurance-disclaimer.ts is a compatibility re-export.",
    targetHint: "shared/domain/evidence/ (SoT as of B02)",
  },
  {
    concept: "evidence-reference-contract",
    path: "shared/domain/evidence/references.ts",
    symbols: [
      "EvidenceReference",
      "createEvidenceReference",
      "CRI_EVIDENCE_REF_SCHEMA_VERSION",
      "isSha256Hex",
    ],
    notes: "Shared evidence pointer contract; does not rewrite historical verdicts.",
    targetHint: "shared/domain/evidence/",
  },
  {
    concept: "parameter-identity-contract",
    path: "shared/domain/cryptography/parameter-identity.ts",
    symbols: [
      "ParameterSetRef",
      "createParameterSetRef",
      "createParameterIdentityBundle",
      "CRI_PARAMETER_IDENTITY_SCHEMA_VERSION",
      "hasParameterSetBinding",
    ],
    notes:
      "Thin parameter-aware identity refs; full research records remain in cri/types.ts. No inventory merge.",
    targetHint: "shared/domain/cryptography/",
  },
  {
    concept: "inventory-identity-labels",
    path: "shared/domain/assets/inventory-identity.ts",
    symbols: [
      "InventoryAssetRef",
      "createModelAAssetRef",
      "createModelBAssetRef",
      "refuseCrossModelMerge",
      "CRI_INVENTORY_IDENTITY_SCHEMA_VERSION",
    ],
    notes:
      "Dual Model A/B labels only; ADR 0002 forbids merge without grant. SoT paths remain migration/discovery/types.ts and capabilities/discovery/types.ts (discovery/types.ts compat re-export).",
    targetHint: "shared/domain/assets/",
  },
  {
    concept: "inventory-reconciliation-without-merge",
    path: "shared/domain/assets/inventory-reconciliation.ts",
    symbols: [
      "InventoryReconcileReport",
      "reconcileDualInventories",
      "assertReconcileHonesty",
      "CRI_INVENTORY_RECONCILE_SCHEMA_VERSION",
    ],
    notes:
      "CRI-DISCOVERY-02: deterministic correspondence/presence report only. mergesDualInventory=false; absence≠deletion; discovered≠confirmed; never flips crossModelEquivalence.",
    targetHint: "shared/domain/assets/",
  },
  {
    concept: "evidence-provenance-contract",
    path: "shared/domain/evidence/provenance.ts",
    symbols: [
      "EvidenceProvenance",
      "createEvidenceProvenance",
      "createLocalHarnessProvenance",
      "provenanceImpliesCertification",
      "CRI_EVIDENCE_PROVENANCE_SCHEMA_VERSION",
    ],
    notes:
      "Provenance metadata for evidence refs; never rewrites historical verdicts or implies certification.",
    targetHint: "shared/domain/evidence/",
  },
  {
    concept: "standards-registry-seed",
    path: "shared/domain/standards/registry.ts",
    symbols: [
      "StandardRef",
      "SHARED_STANDARDS_SEED",
      "getStandardById",
      "mapAlgorithmStandardLabel",
      "standardImpliesProductCertification",
      "CRI_STANDARDS_REGISTRY_SCHEMA_VERSION",
    ],
    notes:
      "Published standards catalog seed; not product FIPS 140-3 validation. Algorithm records stay in core/algorithm-registry.",
    targetHint: "shared/domain/standards/",
  },
  {
    concept: "authorization-decision-contract",
    path: "shared/domain/policy/authorization.ts",
    symbols: [
      "AuthorizationDecision",
      "createAuthorizationDecision",
      "requireExplicitAuthorization",
      "toLegacyAuthorizationGate",
      "authorizationImpliesProductionCutover",
      "CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION",
    ],
    notes:
      "Explicit authorization gate contract; never implies production cutover. Full policy engine stays in core/policy-engine.",
    targetHint: "shared/domain/policy/",
  },
  {
    concept: "risk-posture-labels",
    path: "shared/domain/policy/risk-posture.ts",
    symbols: [
      "RiskPostureRef",
      "RiskPostureLevel",
      "createRiskPostureRef",
      "mapLegacyPolicyRiskPosture",
      "riskPostureImpliesHoldReopen",
      "riskPostureImpliesProductionCutover",
      "CRI_RISK_POSTURE_SCHEMA_VERSION",
    ],
    notes:
      "Shared baseline/elevated/emergency labels; never reopen holds or authorize cutover. Negotiation logic stays in core/policy-engine.",
    targetHint: "shared/domain/policy/",
  },
  {
    concept: "hybrid-composition-labels",
    path: "shared/domain/cryptography/hybrid-composition.ts",
    symbols: [
      "HybridCompositionRef",
      "HybridComponentRef",
      "createHybridCompositionRef",
      "hybridLabelingImpliesAssurance",
      "hybridComponentsImplyIndependence",
      "CRI_HYBRID_COMPOSITION_SCHEMA_VERSION",
    ],
    notes:
      "Hybrid/classical-component labels; labeling ≠ assurance (CRI-04). Full hybrid-assurance analysis stays in cri/.",
    targetHint: "shared/domain/cryptography/",
  },
  {
    concept: "migration-phase-labels",
    path: "shared/domain/policy/migration-phase.ts",
    symbols: [
      "MigrationPhaseRef",
      "MigrationPhaseLevel",
      "createMigrationPhaseRef",
      "mapLegacyMigrationPhase",
      "migrationPhaseImpliesProductionCutover",
      "migrationPhaseImpliesAutomaticKeyRotation",
      "CRI_MIGRATION_PHASE_SCHEMA_VERSION",
    ],
    notes:
      "Shared rsa-legacy→pq-only phase labels; never authorize cutover or auto key rotation. PHASE_META stays in core/policy-engine.",
    targetHint: "shared/domain/policy/",
  },
  {
    concept: "evidence-trust-class-helpers",
    path: "shared/domain/evidence/trust-class.ts",
    symbols: [
      "refuseTrustClassUpgrade",
      "assertSourceKindAllowsTrustClass",
      "trustClassImpliesCertification",
      "compareTrustClass",
      "EVIDENCE_TRUST_CLASS_RANK",
      "CRI_EVIDENCE_TRUST_CLASS_SCHEMA_VERSION",
    ],
    notes:
      "Trust-class rank/upgrade refusal; wired into provenance + core operation-evidence / algorithm-registry hybrid binding.",
    targetHint: "shared/domain/evidence/",
  },
  {
    concept: "migration-assurance-lock",
    path: "migration/assurance/lock.ts",
    symbols: ["acquireStoreLock", "withStoreLock", "AssuranceLockError"],
    notes: "PQM verification lock; Assurance single-writer intent for verify workflow.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-ri-capability-boundary",
    path: "capabilities/ri/boundary.ts",
    symbols: [
      "CRI_RI_EXTRACTION",
      "CRI_RI_CAPABILITY_ID",
      "CRI_TRANSFORM_RI_EXTRACTION_SLICE",
      "CRI_RI_LEAF_EXTRACT",
      "CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE",
      "CRI_RI_LEAF_EXTRACT_IDS",
      "CRI_TRANSFORM_RI_LEAF_IDS_SLICE",
      "CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH",
      "CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE",
      "CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY",
      "CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE",
      "CRI_RI_LEAF_EXTRACT_CLASSIFICATION",
      "CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE",
      "CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT",
      "CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE",
      "CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS",
      "CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE",
      "CRI_RI_LEAF_EXTRACT_CRI03_AUTH",
      "CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE",
      "CRI_RI_LEAF_EXTRACT_CRI04_AUTH",
      "CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE",
      "CRI_RI_LEAF_EXTRACT_CRI05_AUTH",
      "CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE",
      "CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION",
      "CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE",
      "CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP",
      "CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE",
      "CRI_RI_LEAF_EXTRACT_INGEST_SCALE",
      "CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE",
      "CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD",
      "CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE",
    ],
    notes:
      "TX-P3-RI: boundary + façade over cri/; B18–B31 leaf extracts with cri/ compat re-exports. No mass moves; no CRI-01/02 assurance expansion.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-errors-leaf",
    path: "capabilities/ri/errors.ts",
    symbols: ["CriDomainError", "CriErrorCode"],
    notes:
      "B18 leaf SoT for CriDomainError; cri/errors.ts is compatibility re-export only.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-ids-leaf",
    path: "capabilities/ri/ids.ts",
    symbols: [
      "newSrmId",
      "deterministicToken",
      "contentSha256",
      "canonicalJson",
      "digestCanonical",
      "parameterTupleHash",
      "SrmIdKind",
    ],
    notes:
      "B19 leaf SoT for SRM identifiers; cri/ids.ts is compatibility re-export only.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-operator-auth-leaf",
    path: "capabilities/ri/operator-auth.ts",
    symbols: [
      "AUTHORIZE_RESEARCH_MUTATION",
      "actorLabel",
      "requireReconcileOperator",
      "requireResearchReviewer",
      "requireHistoryRewriteAuthority",
      "CriOperatorRole",
      "CriAuthContext",
    ],
    notes:
      "B20 leaf SoT for operator auth boundaries; cri/operator-auth.ts is compatibility re-export only.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-broker-custody-leaf",
    path: "capabilities/ri/broker-custody-receipt.ts",
    symbols: [
      "issueBrokerCustodyReceipt",
      "verifyBrokerCustodyReceipt",
      "extractBrokerEvidenceId",
      "extractBrokerCustodyReceiptParts",
      "sourceHasLiveBrokerVerifiedCustody",
      "BROKER_CUSTODY_DIGEST_NOTE_RE",
      "BrokerCustodyReceiptParts",
    ],
    notes:
      "B21 leaf SoT for broker custody receipt crypto; cri/broker-custody-receipt.ts is compatibility re-export only.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-classification-leaf",
    path: "capabilities/ri/classification-consistency.ts",
    symbols: [
      "evaluateStructureConsistency",
      "consistencyBlocksTrusted",
      "StructureConsistencyResult",
    ],
    notes:
      "B22 leaf SoT for ParameterSet↔AlgebraicStructure consistency (L-FA1); cri/classification-consistency.ts is compatibility re-export only.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-controlled-pilot-leaf",
    path: "capabilities/ri/controlled-pilot-acceptance.ts",
    symbols: [
      "buildControlledPilotAcceptanceEvidence",
      "controlledPilotAcceptanceDigest",
      "assertControlledPilotEvidenceConsistent",
      "CONTROLLED_PILOT_ASSESSMENT_STATUS",
      "CONTROLLED_PILOT_NON_CLAIMS",
      "ControlledPilotAcceptanceEvidence",
    ],
    notes:
      "B23 leaf SoT for controlled-pilot acceptance assessment lock; cri/controlled-pilot-acceptance.ts is compatibility re-export only. Assessment-only; does not authorize Phase 3.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-eng17-ir-limitations-leaf",
    path: "capabilities/ri/eng17-ir-limitations.ts",
    symbols: [
      "buildEng17IrLimitationsEvidence",
      "eng17IrLimitationsDigest",
      "assertEng17IrLimitationsEvidenceConsistent",
      "ENG17_IR_LIMITATIONS_HONESTY_STATUS",
      "ENG17_IR_NON_CLAIMS",
      "Eng17IrLimitationsEvidence",
    ],
    notes:
      "B24 leaf SoT for ENG-17 IR limitations honesty lock; cri/eng17-ir-limitations.ts is compatibility re-export only. Assessment-only; does not authorize Phase 3.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-cri03-auth-leaf",
    path: "capabilities/ri/cri-03-authorization.ts",
    symbols: [
      "buildCri03AuthorizationEvidence",
      "cri03AuthorizationDigest",
      "assertCri03AuthorizationEvidenceConsistent",
      "CRI03_AUTHORIZATION_STATUS",
      "CRI03_CRI00_TRACKING",
      "CRI03_NON_CLAIMS",
      "Cri03AuthorizationEvidence",
    ],
    notes:
      "B25 leaf SoT for CRI-03 authorization lock; cri/cri-03-authorization.ts is compatibility re-export only. Retains CRI-00 EXTERNAL_HOLD; does not authorize CRI-04/05 or Phase 3.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-cri04-auth-leaf",
    path: "capabilities/ri/cri-04-authorization.ts",
    symbols: [
      "buildCri04AuthorizationEvidence",
      "cri04AuthorizationDigest",
      "assertCri04AuthorizationEvidenceConsistent",
      "CRI04_AUTHORIZATION_STATUS",
      "CRI04_CRI00_TRACKING",
      "CRI04_NON_CLAIMS",
      "Cri04AuthorizationEvidence",
    ],
    notes:
      "B26 leaf SoT for CRI-04 authorization lock; cri/cri-04-authorization.ts is compatibility re-export only. Retains CRI-00 EXTERNAL_HOLD; does not authorize CRI-05 or Phase 3.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-cri05-auth-leaf",
    path: "capabilities/ri/cri-05-authorization.ts",
    symbols: [
      "buildCri05AuthorizationEvidence",
      "cri05AuthorizationDigest",
      "assertCri05AuthorizationEvidenceConsistent",
      "CRI05_AUTHORIZATION_STATUS",
      "CRI05_CRI00_TRACKING",
      "CRI05_NON_CLAIMS",
      "Cri05AuthorizationEvidence",
    ],
    notes:
      "B27 leaf SoT for CRI-05 authorization lock; cri/cri-05-authorization.ts is compatibility re-export only. Retains CRI-00 EXTERNAL_HOLD; does not authorize Phase 3 / BENCH / migration.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-cri00-disposition-leaf",
    path: "capabilities/ri/cri-00-residual-disposition.ts",
    symbols: [
      "buildCri00ResidualDispositionEvidence",
      "cri00ResidualDispositionDigest",
      "assertCri00DispositionEvidenceConsistent",
      "CRI_00_RESIDUAL_DISPOSITION_STATUS",
      "CRI_00_TRACKING_STATUS",
      "CRI_00_NON_CLAIMS",
      "Cri00ResidualDispositionEvidence",
    ],
    notes:
      "B28 leaf SoT for CRI-00 residual disposition honesty; cri/cri-00-residual-disposition.ts is compatibility re-export only. Engineering honesty only; organizational disposition remains incomplete / EXTERNAL_HOLD.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-cri00-org-disp-leaf",
    path: "capabilities/ri/cri-00-org-disposition-scaffolding.ts",
    symbols: [
      "buildCri00OrgDispositionScaffoldingEvidence",
      "cri00OrgDispositionScaffoldingDigest",
      "assertCri00OrgDispositionScaffoldingEvidenceConsistent",
      "CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS",
      "CRI_00_ORG_DISP_NON_CLAIMS",
      "Cri00OrgDispositionScaffoldingEvidence",
    ],
    notes:
      "B29 leaf SoT for CRI-00 org disposition scaffolding; cri/cri-00-org-disposition-scaffolding.ts is compatibility re-export only. Scaffolding only; does not invent owners or ACCEPTED_RISK.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-ingest-scale-leaf",
    path: "capabilities/ri/ingest-scale-authorization-gate.ts",
    symbols: [
      "buildIngestScaleGateEvidence",
      "ingestScaleGateDigest",
      "assertIngestScaleEvidenceConsistent",
      "INGEST_SCALE_GATE_RESOLUTION_STATUS",
      "CONTINUOUS_INGESTION_READY_FORBIDDEN",
      "INGEST_SCALE_NON_CLAIMS",
      "IngestScaleGateEvidence",
    ],
    notes:
      "B30 leaf SoT for ingest/scale authorization gate; cri/ingest-scale-authorization-gate.ts is compatibility re-export only. Does not authorize Phase 3 / BENCH or emit CONTINUOUS_INGESTION_READY.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-ri-external-hold-leaf",
    path: "capabilities/ri/external-hold-scaffolding.ts",
    symbols: [
      "buildExternalHoldScaffoldingEvidence",
      "externalHoldScaffoldingDigest",
      "assertExternalHoldScaffoldingEvidenceConsistent",
      "EXTERNAL_HOLD_SCAFFOLDING_STATUS",
      "EXTERNAL_HOLD_SELF_CHECK",
      "EXTERNAL_HOLD_NON_CLAIMS",
      "ExternalHoldScaffoldingEvidence",
    ],
    notes:
      "B31 leaf SoT for EXTERNAL_HOLD / FORBIDDEN scaffolding; cri/external-hold-scaffolding.ts is compatibility re-export only. Scaffolding complete ≠ hold resolved.",
    targetHint: "capabilities/ri/",
  },
  {
    concept: "cri-discovery-capability-boundary",
    path: "capabilities/discovery/boundary.ts",
    symbols: [
      "CRI_DISCOVERY_EXTRACTION",
      "CRI_DISCOVERY_CAPABILITY_ID",
      "CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE",
    ],
    notes:
      "TX-P4-DISC: boundary + façade over discovery/; B32–B42 leaf extracts (safe-fs, confidence, prioritize, classify, scope, identity, tls-semantics, inventory-custody, orchestrator, types, cbom-bridge) with discovery/ compat re-exports. No mass moves; no Model A/B merge.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-safe-fs-leaf",
    path: "capabilities/discovery/safe-fs.ts",
    symbols: [
      "DiscoveryFsError",
      "readFileNoFollow",
      "readFileNoFollowSync",
      "lstatNoThrow",
    ],
    notes:
      "B32 leaf SoT for TOCTOU-safe discovery filesystem helpers; discovery/safe-fs.ts is compatibility re-export only.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-confidence-leaf",
    path: "capabilities/discovery/confidence.ts",
    symbols: [
      "calibrateConfidence",
      "confidenceNotes",
    ],
    notes:
      "B33 leaf SoT for ADV-DISC-007 ordinal confidence bands; discovery/confidence.ts is compatibility re-export only. Not calibrated probability / risk score.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-prioritize-leaf",
    path: "capabilities/discovery/prioritize.ts",
    symbols: [
      "explainMigrationPriority",
    ],
    notes:
      "B34 leaf SoT for explainable migration prioritization recommendations; discovery/prioritize.ts is compatibility re-export only. Not a production cutover grant.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-classify-leaf",
    path: "capabilities/discovery/classify.ts",
    symbols: [
      "familyOf",
      "classifyQuantum",
      "applyClassification",
    ],
    notes:
      "B35 leaf SoT for quantum/algorithm classification helpers; discovery/classify.ts is compatibility re-export only. Not a production cutover grant.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-scope-leaf",
    path: "capabilities/discovery/scope.ts",
    symbols: [
      "DiscoveryScopeError",
      "resolveFilesystemRoots",
      "buildDiscoveryScope",
      "assertPathInScope",
    ],
    notes:
      "B36 leaf SoT for discovery filesystem/TLS scope helpers; discovery/scope.ts is compatibility re-export only. Scope containment only — not a cutover grant.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-identity-leaf",
    path: "capabilities/discovery/identity.ts",
    symbols: [
      "computeAssetId",
      "computeCertificateAssetId",
      "fingerprintBytes",
      "deduplicateAssets",
    ],
    notes:
      "B37 leaf SoT for stable asset identity / dedup helpers; discovery/identity.ts is compatibility re-export only. E2E-EXP-02: fingerprint ≠ TLS service identity.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-tls-semantics-leaf",
    path: "capabilities/discovery/tls-semantics.ts",
    symbols: [
      "deriveActiveTlsSemantics",
    ],
    notes:
      "B38 leaf SoT for ADV-DISC-004 active TLS negotiated semantics; discovery/tls-semantics.ts is compatibility re-export only. Does not authorize TLS probes or cutover.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-inventory-custody-leaf",
    path: "capabilities/discovery/inventory-custody.ts",
    symbols: [
      "INVENTORY_CUSTODY_KIND",
      "mintInventoryCustodyReceiptForArtifact",
      "verifyInventoryCustodyReceipt",
      "mintInventoryCustodyReceiptsForAssets",
    ],
    notes:
      "B39 leaf SoT for INV-CUST inventory custody receipts; discovery/inventory-custody.ts is compatibility re-export only. Forged fingerprint alone cannot authorize CONFIRMED.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-orchestrator-leaf",
    path: "capabilities/discovery/orchestrator.ts",
    symbols: [
      "listCollectors",
      "runDiscovery",
    ],
    notes:
      "B40 leaf SoT for multi-collector discovery orchestration; discovery/orchestrator.ts is compatibility re-export only. Local-first; TLS still requires authorizeTls.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-types-leaf",
    path: "capabilities/discovery/types.ts",
    symbols: [
      "DISCOVERY_SCHEMA_VERSION",
      "DISCOVERY_PACKAGE_VERSION",
      "CryptographicAsset",
      "DiscoveryRunResult",
      "DiscoveryScope",
    ],
    notes:
      "B41 leaf SoT for Model B discovery inventory types; discovery/types.ts is compatibility re-export only. Does not merge Model A estate types (ADR 0002).",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-discovery-cbom-bridge-leaf",
    path: "capabilities/discovery/cbom-bridge.ts",
    symbols: [
      "discoveryInventoryToCbom",
    ],
    notes:
      "B42 leaf SoT for inventory→CycloneDX CBOM bridge; discovery/cbom-bridge.ts is compatibility re-export only. ADV-DISC-001/008 honesty; capabilities→core allowed for CBOM interop types.",
    targetHint: "capabilities/discovery/",
  },
  {
    concept: "cri-pqm-capability-boundary",
    path: "capabilities/pqc_migration/boundary.ts",
    symbols: [
      "CRI_PQM_EXTRACTION",
      "CRI_PQM_CAPABILITY_ID",
      "CRI_TRANSFORM_PQM_EXTRACTION_SLICE",
      "planningImpliesExecution",
      "executionImpliesCutover",
      "pqmFacadeAuthorizesProductionMigration",
    ],
    notes:
      "TX-P5-PQM first slice + B43–B54 leaves + B75–B78 heavy-dep leaves (… pilot, orchestration, estate, bind-assurance): planning/assessment/pilot/dry-run-orchestrator/estate/bind façade over migration/. Planning≠execution≠cutover; pilot/orchestration/estate/bind≠cutover; bind≠production readiness/fleet; no prod migrate auth; orchestration does not close production-orchestration gap.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-assessment-leaf",
    path: "capabilities/pqc_migration/assessment.ts",
    symbols: [
      "assessDiscovery",
      "parseRiskPosture",
      "categorizeRisk",
      "DEFAULT_WEIGHTS",
      "RISK_POSTURES",
    ],
    notes:
      "B43 leaf SoT for PQM assessment / risk posture scoring; migration/assessment/index.ts is compatibility re-export only. Assessment ≠ cutover; posture is operator-selected.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-destination-profile-leaf",
    path: "capabilities/pqc_migration/destination-profile.ts",
    symbols: [
      "PURE_PQ_DESTINATION",
      "PURE_PQ_CUTOVER_WAVES",
      "listClassicalDependencies",
      "recommendedBridgePhase",
      "purePqEndStateSummary",
    ],
    notes:
      "B44 leaf SoT for pure-PQ destination profile / cutover waves; migration/planning/destination-profile.ts is compatibility re-export only. Hybrid transition-only; autoReplaceCerts false; planning ≠ cutover.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-historical-playbook-leaf",
    path: "capabilities/pqc_migration/historical-playbook.ts",
    symbols: [
      "BREAK_GLASS_CHECKLIST",
      "HISTORICAL_HONESTY",
      "classifyDiscoveryRsaFindings",
      "buildHistoricalRsaPlaybook",
    ],
    notes:
      "B45 leaf SoT for historical RSA break-glass playbook; migration/planning/historical-playbook.ts is compatibility re-export only. Does not un-leak past harvests; classifyRsaUsage used for classification only.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-planning-leaf",
    path: "capabilities/pqc_migration/planning.ts",
    symbols: [
      "planFromAssessment",
      "MigrationPlan",
      "PlanOptions",
    ],
    notes:
      "B46 leaf SoT for MigrationPlan planning; migration/planning/index.ts is compatibility re-export only. Planning ≠ execution ≠ cutover; hybrid transition-only; never auto-replace certs.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-dependency-map-leaf",
    path: "capabilities/pqc_migration/dependency-map.ts",
    symbols: [
      "buildDependencyMap",
      "buildSequencingReport",
      "DependencyMap",
      "SequencingReport",
    ],
    notes:
      "B47 leaf SoT for dependency-map / sequencing; migration/planning/dependency-map.ts is compatibility re-export only. Never auto-replace certs; capabilities→infrastructure allowed for cert/TLS inventory types.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-inventory-identity-leaf",
    path: "capabilities/pqc_migration/inventory-identity.ts",
    symbols: [
      "INVENTORY_MODEL_A",
      "createModelAAssetRef",
      "refuseCrossModelMerge",
      "CRI_INVENTORY_IDENTITY_SCHEMA_VERSION",
    ],
    notes:
      "B48 leaf SoT for Model A inventory identity labels; migration/discovery/inventory-identity.ts is compatibility re-export only. Labels only — no Model B merge (ADR 0002).",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-rollback-leaf",
    path: "capabilities/pqc_migration/rollback.ts",
    symbols: [
      "rollbackGuidance",
      "createMigrationCheckpoint",
      "restoreFromCheckpoint",
      "MigrationCheckpoint",
    ],
    notes:
      "B49 leaf SoT for rollback guidance + lab checkpoint restore; migration/rollback/index.ts is compatibility re-export only. Guidance ≠ automatic restore; restore ≠ production cutover; never auto-delete legacy material.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-validation-leaf",
    path: "capabilities/pqc_migration/validation.ts",
    symbols: [
      "roundTripProof",
    ],
    notes:
      "B50 leaf SoT for hybrid round-trip validation proof; migration/validation/index.ts is compatibility re-export only. Proof ≠ production cutover / migrate authorization. suite.ts remains under migration/validation.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-recovery-leaf",
    path: "capabilities/pqc_migration/recovery.ts",
    symbols: [
      "backupRecoveryState",
      "restoreRecoveryState",
      "verifyCheckpointRestore",
      "recoverInterruptedOrchestrator",
    ],
    notes:
      "B51 leaf SoT for recovery backup/restore drills; migration/recovery/index.ts is compatibility re-export only. Lab drills ≠ production cutover; never auto-delete legacy material. Composes local rollback + orchestration leaves.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-targets-leaf",
    path: "capabilities/pqc_migration/targets.ts",
    symbols: [
      "planTargetMigration",
      "migrationStatusFromOrchestrator",
      "TargetMigrationPlan",
    ],
    notes:
      "B52 leaf SoT for per-target workflow plans; migration/workflows/targets.ts is compatibility re-export only. Hybrid transition-only; never auto-replace production certificates; planning ≠ cutover.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-readiness-types-leaf",
    path: "capabilities/pqc_migration/readiness-types.ts",
    symbols: [
      "ReadinessArea",
      "ReadinessStepResult",
      "MigrationReadinessReport",
      "ReadinessAssuranceBinding",
    ],
    notes:
      "B53 leaf SoT for readiness demo evidence type shapes; migration/readiness/types.ts is compatibility re-export only. Types ≠ production readiness / fleet orchestration. run-demo remains under migration/readiness; bind-assurance extracted B78.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-validation-suite-leaf",
    path: "capabilities/pqc_migration/validation-suite.ts",
    symbols: [
      "runValidationSuite",
      "ValidationSuiteReport",
    ],
    notes:
      "B54 leaf SoT for expanded validation suite; migration/validation/suite.ts is compatibility re-export only. Lab/interop suite ≠ production cutover. Composes local validation leaf + core/infrastructure.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-pilot-leaf",
    path: "capabilities/pqc_migration/pilot.ts",
    symbols: [
      "runPilotValidation",
      "PilotValidationResult",
    ],
    notes:
      "B75 leaf SoT for lab/pilot estate validation; migration/pilot/validate.ts is compatibility re-export only. First isolatable heavy-dep PQM leaf. Pilot ≠ production cutover / migrate authorization. Composes local rollback/recovery/orchestration + deferred migration/execution.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-orchestration-leaf",
    path: "capabilities/pqc_migration/orchestration.ts",
    symbols: [
      "createOrchestratorJob",
      "advanceOrchestrator",
      "orchestratorStatusView",
      "ORCHESTRATOR_STAGES",
    ],
    notes:
      "B76 leaf SoT for lab/dry-run orchestrator job state machine; migration/orchestration/orchestrator.ts is compatibility re-export only. Second isolatable heavy-dep PQM leaf. Orchestration ≠ production cutover / migrate authorization; does not close production-orchestration gap. Composes local rollback leaf.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-estate-leaf",
    path: "capabilities/pqc_migration/estate.ts",
    symbols: [
      "assessEnterpriseEstate",
      "EnterpriseEstateAssessment",
    ],
    notes:
      "B77 leaf SoT for lab/representative enterprise estate coherence assessment; migration/estate/assess-enterprise.ts is compatibility re-export only. Third isolatable heavy-dep PQM leaf. Estate ≠ production cutover / migrate authorization; does not invent ACCEPTED_RISK owners. Composes local assessment/dependency-map + deferred migration/discovery + engines maturity + core/infra.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-pqm-bind-assurance-leaf",
    path: "capabilities/pqc_migration/bind-assurance.ts",
    symbols: [
      "bindReadinessToAssurance",
      "ReadinessAssuranceBindResult",
    ],
    notes:
      "B78 leaf SoT for local-first readiness→assurance demo bind; migration/readiness/bind-assurance.ts is compatibility re-export only. Fourth isolatable heavy-dep PQM leaf. Bind ≠ production readiness / fleet orchestration / cutover / migrate authorization; does not invent ACCEPTED_RISK owners. Composes local readiness-types + deferred migration/assurance.",
    targetHint: "capabilities/pqc_migration/",
  },
  {
    concept: "cri-assurance-capability-boundary",
    path: "capabilities/assurance/boundary.ts",
    symbols: [
      "CRI_ASSURANCE_EXTRACTION",
      "CRI_ASSURANCE_CAPABILITY_ID",
      "CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE",
      "assuranceFacadeWeakensEvidenceIsolation",
      "assuranceFacadeWeakensIdentityAuth",
      "assuranceFacadeRewritesVerdicts",
    ],
    notes:
      "TX-P6-ASR first slice + B55–B66 leaves + B70–B74 multi-file ASR directory extracts (organizational-exposure through research) with cvr/ compat re-exports. Preserves evidence isolation/identity/auth; no verdict rewrite.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-errors-leaf",
    path: "capabilities/assurance/errors.ts",
    symbols: [
      "CvrDomainError",
      "CvrErrorCode",
    ],
    notes:
      "B55 leaf SoT for CVR domain error taxonomy; cvr/errors.ts is compatibility re-export only. Does not weaken isolation/identity/auth or rewrite verdicts.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-ids-leaf",
    path: "capabilities/assurance/ids.ts",
    symbols: [
      "CvrIdKind",
      "deterministicToken",
      "newCvrId",
      "contentSha256",
      "canonicalJson",
      "digestCanonical",
    ],
    notes:
      "B56 leaf SoT for CVR stable identifiers; cvr/ids.ts is compatibility re-export only. Does not weaken isolation/identity/auth or rewrite verdicts.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-state-machine-leaf",
    path: "capabilities/assurance/state-machine.ts",
    symbols: [
      "CVR_CASE_STATES",
      "canTransition",
      "assertTransition",
      "allowedTransitions",
      "resolutionRequiresValidation",
    ],
    notes:
      "B57 leaf SoT for CVR case state-machine transition guards; cvr/state-machine.ts is compatibility re-export only. Guards ≠ verdict rewrite. Composes local ./types after B58.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-types-leaf",
    path: "capabilities/assurance/types.ts",
    symbols: [
      "CVR_DOMAIN_SCHEMA_VERSION",
      "CVR_DOMAIN_PACKAGE_VERSION",
      "CvrCaseState",
      "CvrCaseAggregate",
      "CvrId",
    ],
    notes:
      "B58 leaf SoT for CVR durable domain model types; cvr/types.ts is compatibility re-export only. Types ≠ verdict rewrite.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-history-leaf",
    path: "capabilities/assurance/history.ts",
    symbols: [
      "historyEntryDigestPreimage",
      "appendHistoryEntry",
      "verifyHistoryChain",
    ],
    notes:
      "B59 leaf SoT for CVR append-only decision history hash-chain; cvr/history.ts is compatibility re-export only. History helpers ≠ verdict rewrite. Composes local ./ids + ./types.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-approval-binding-leaf",
    path: "capabilities/assurance/approval-binding.ts",
    symbols: [
      "computePlanApprovalBinding",
      "approvalBindingsEqual",
      "isPlanApprovalBindingCurrent",
      "invalidateStalePlanApprovals",
    ],
    notes:
      "B60 leaf SoT for CVR plan approval ↔ assessment version binding; cvr/approval-binding.ts is compatibility re-export only. Binding helpers ≠ verdict rewrite. Composes local ./ids + ./types.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-invariants-leaf",
    path: "capabilities/assurance/invariants.ts",
    symbols: [
      "assertNoSupersessionCycles",
      "assertStatePrerequisites",
      "assertAggregateInvariants",
    ],
    notes:
      "B61 leaf SoT for CVR aggregate invariant checks; cvr/invariants.ts is compatibility re-export only. Invariants ≠ verdict rewrite. Composes local ./state-machine + ./history + ./approval-binding + ./errors + ./types.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-store-leaf",
    path: "capabilities/assurance/store.ts",
    symbols: [
      "CvrCaseStore",
      "CvrStoreManifest",
      "PersistedCaseEnvelope",
    ],
    notes:
      "B62 leaf SoT for CVR durable case store; cvr/store.ts is compatibility re-export only. Store ≠ verdict rewrite. Composes local Assurance leaves + migration/assurance path/lock helpers (capabilities→migration already allowlisted).",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-service-leaf",
    path: "capabilities/assurance/service.ts",
    symbols: [
      "CvrCaseService",
      "rejectCrossCaseAttach",
      "CreateCaseInput",
      "IngestDisclosureInput",
    ],
    notes:
      "B63 leaf SoT for CVR durable case service / lifecycle; cvr/service.ts is compatibility re-export only. Service ≠ verdict rewrite. Composes local Assurance leaves only (ids/history/state-machine/invariants/approval-binding/store/errors/types).",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-phase3-kickoff-gate-leaf",
    path: "capabilities/assurance/phase-3-kickoff-gate.ts",
    symbols: [
      "PHASE3_IMPLEMENTATION_STATE",
      "PHASE3_KICKOFF_READINESS_STATUS",
      "buildPhase3KickoffGateEvidence",
      "phase3KickoffGateDigest",
      "assertPhase3KickoffEvidenceConsistent",
    ],
    notes:
      "B64 leaf SoT for Phase 3 kickoff readiness / authorization-gate lock; cvr/phase-3-kickoff-gate.ts is compatibility re-export only. Kickoff readiness ≠ Phase 3 product auth / ≠ verdict rewrite. Zero cross-package deps (node builtins only).",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-phase3-residual-disposition-leaf",
    path: "capabilities/assurance/phase-3-residual-disposition.ts",
    symbols: [
      "PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS",
      "PHASE3_RESIDUAL_IDS",
      "buildPhase3ResidualDispositionEvidence",
      "phase3ResidualDispositionDigest",
      "assertPhase3ResidualDispositionEvidenceConsistent",
    ],
    notes:
      "B65 leaf SoT for Phase 3 residual disposition honesty lock; cvr/phase-3-residual-disposition.ts is compatibility re-export only. Residual honesty ≠ Phase 3 product auth / ≠ verdict rewrite. Composes local ./phase-3-kickoff-gate.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-phase3-authorization-leaf",
    path: "capabilities/assurance/phase-3-authorization.ts",
    symbols: [
      "PHASE3_AUTHORIZATION_STATUS",
      "PHASE3_CRI00_TRACKING",
      "buildPhase3AuthorizationEvidence",
      "phase3AuthorizationDigest",
      "assertPhase3AuthorizationEvidenceConsistent",
    ],
    notes:
      "B66 leaf SoT for Phase 3 product authorization lock; cvr/phase-3-authorization.ts is compatibility re-export only. Leaf move of existing auth SoT — does not expand product scope / reopen EXTERNAL_HOLD / invent owners. Composes local kickoff-gate + residual-disposition.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-organizational-exposure-leaf",
    path: "capabilities/assurance/organizational-exposure/match.ts",
    symbols: [
      "matchOrganizationalAssets",
    ],
    notes:
      "B70 directory-extract SoT for organizational asset matching; cvr/organizational-exposure/ is compatibility barrel only. Technical scope ≠ organizational exposure. Does not weaken isolation/identity/auth, rewrite verdicts, reopen EXTERNAL_HOLD, or invent owners. Not a mass move.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-evidence-broker-leaf",
    path: "capabilities/assurance/evidence-broker/auth.ts",
    symbols: [
      "signBrokerRequest",
      "verifyBrokerRequest",
    ],
    notes:
      "B71 directory-extract SoT for evidence-broker IPC auth + custody; cvr/evidence-broker/ is compatibility barrel only. Preserves evidence isolation; does not rewrite verdicts, reopen EXTERNAL_HOLD, or invent owners. Not a mass move.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-identity-leaf",
    path: "capabilities/assurance/identity/authorization.ts",
    symbols: [
      "ReviewerAuthorizationService",
      "AUTHORIZATION_POLICY_VERSION",
    ],
    notes:
      "B72 directory-extract SoT for reviewer identity/authorization; cvr/identity/ is compatibility barrel only. Does not weaken identity/auth gates, rewrite verdicts, reopen EXTERNAL_HOLD, or invent owners. Retains deferred research integrity-gate via cvr/. Not a mass move.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-exposure-leaf",
    path: "capabilities/assurance/exposure/trust-gate.ts",
    symbols: [
      "decideExposureAuthority",
      "assertOrgAuthoritativeConfirmedAllowed",
    ],
    notes:
      "B73 directory-extract SoT for Phase 3 exposure determination / risk prioritization; cvr/exposure/ is compatibility barrel only. Technical scope ≠ organizational exposure. Does not weaken isolation/identity/auth, rewrite verdicts, reopen EXTERNAL_HOLD, invent owners, or expand Phase 3 product scope. Demo composes local research pipeline after B74. Not a mass move.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "cri-assurance-research-leaf",
    path: "capabilities/assurance/research/integrity-gate.ts",
    symbols: [
      "assertClaimArtifactIntact",
      "evaluateDisclosureArtifactIntegrity",
    ],
    notes:
      "B74 directory-extract SoT for research intelligence (ingest/integrity/extract/normalize/assess/scope/pipeline); cvr/research/ is compatibility barrel only. Last deferred multi-file ASR package. Does not weaken isolation/identity/auth, rewrite verdicts, reopen EXTERNAL_HOLD, invent owners, or expand Phase 3 product scope. Not a mass move.",
    targetHint: "capabilities/assurance/",
  },
  {
    concept: "resilience-posture-capability-boundary",
    path: "capabilities/resilience_posture/boundary.ts",
    symbols: [
      "CRI_RESILIENCE_POSTURE_EXTRACTION",
      "CRI_RESILIENCE_POSTURE_CAPABILITY_ID",
      "CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE",
      "resiliencePostureImpliesCertification",
      "resiliencePostureImpliesProductionCutover",
      "resiliencePostureImpliesHoldReopen",
    ],
    notes:
      "TX-P7-RES first slice + B67–B68 maturity/risk-engine leaves with engines/ compat re-exports. Not certification; not cutover.",
    targetHint: "capabilities/resilience_posture/",
  },
  {
    concept: "cri-resilience-maturity-leaf",
    path: "capabilities/resilience_posture/maturity.ts",
    symbols: [
      "assessMaturity",
      "MATURITY_LABELS",
      "MaturityLevel",
      "MaturityAssessment",
      "MaturityInput",
    ],
    notes:
      "B67 leaf SoT for readiness maturity model; engines/risk/maturity.ts is compatibility re-export only. Maturity ≠ certification / ≠ cutover / ≠ hold reopen. Type-deps on migration discovery/assessment + core policy-engine.",
    targetHint: "capabilities/resilience_posture/",
  },
  {
    concept: "cri-resilience-risk-engine-leaf",
    path: "capabilities/resilience_posture/risk-engine.ts",
    symbols: [
      "assessDiscovery",
      "parseRiskPosture",
      "assessMaturity",
      "MATURITY_LABELS",
      "RISK_POSTURES",
    ],
    notes:
      "B68 leaf SoT for Risk Assessment Engine façade; engines/risk/index.ts is compatibility re-export only. Curated estate risk + maturity surface — ≠ certification / ≠ cutover / ≠ hold reopen. Assessment symbols via migration/assessment (PQM SoT); maturity via local B67 leaf.",
    targetHint: "capabilities/resilience_posture/",
  },
  {
    concept: "apps-cli-thin-entry",
    path: "apps/cli/boundary.ts",
    symbols: [
      "CRI_APPS_CLI_ENTRY",
      "CRI_APPS_CLI_ENTRY_ID",
      "CRI_TRANSFORM_APPS_CLI_SLICE",
      "LEGACY_CLI_SOT",
      "appsCliRewritesWorkingCli",
      "legacyCliRemainsSoT",
      "appsCliImpliesEmptySiblingTheater",
    ],
    notes:
      "TX-P8-APP: thin apps/cli entry routes via capability façades; legacy cli/ remains working CLI SoT; no rewrite; no empty sibling theater.",
    targetHint: "apps/cli/",
  },
  {
    concept: "cri-apps-cli-operator-routes",
    path: "apps/cli/operator-cli-routes.ts",
    symbols: [
      "OPERATOR_CLI_SOT_ROUTES",
      "resolveOperatorCliSotRoute",
      "CRI_APPS_CLI_OPERATOR_ROUTES",
    ],
    notes:
      "B79 TX-P8-APP thin follow-on: discovery-only catalog of working cli/*.ts satellite SoT paths. Does not rewrite working CLI; satellites remain under cli/; no empty apps/api or apps/web theater; no mass moves.",
    targetHint: "apps/cli/",
  },
] as const;

/**
 * Ideal import direction (from → allowed tos). Apps/tooling may import broadly.
 */
export const IDEAL_ALLOWED_EDGES: Readonly<Record<BoundaryPackage, readonly BoundaryPackage[]>> = {
  /**
   * Thin app entries may reach capability façades + legacy cli SoT + shared.
   * Must not pull platform/core engines directly in this first slice.
   */
  apps: ["apps", "capabilities", "cli", "shared"],
  cli: [
    "core",
    "cri",
    "cvr",
    "capabilities",
    "discovery",
    "engines",
    "infrastructure",
    "intelligence",
    "migration",
    "shared",
    "bench",
    "benchmarks",
    "cli",
  ],
  /**
   * Next.js Control Center + honesty API routes under src/ may reach discovery
   * SoT and capability façades (local-first dashboard; no remotes).
   */
  src: [
    "core",
    "engines",
    "infrastructure",
    "migration",
    "shared",
    "src",
    "discovery",
    "capabilities",
  ],
  scripts: [
    "core",
    "cri",
    "cvr",
    "capabilities",
    "discovery",
    "engines",
    "infrastructure",
    "intelligence",
    "migration",
    "shared",
    "bench",
    "benchmarks",
    "scripts",
  ],
  /**
   * B67: engines→capabilities for compatibility re-exports of extracted RES
   * leaves (transitional strangler cycle with capabilities→engines façade
   * imports — listed in KNOWN_PACKAGE_CYCLES).
   */
  engines: ["core", "discovery", "infrastructure", "migration", "shared", "engines", "capabilities"],
  core: ["core", "infrastructure", "shared"],
  infrastructure: ["core", "infrastructure", "shared"],
  /**
   * B32: discovery→capabilities for compatibility re-exports of extracted leaves
   * (transitional strangler cycle with capabilities→discovery façade imports —
   * listed in KNOWN_PACKAGE_CYCLES).
   */
  discovery: ["core", "infrastructure", "discovery", "shared", "capabilities"],
  /**
   * B43: migration→capabilities for compatibility re-exports of extracted PQM
   * leaves (transitional strangler cycle with capabilities→migration façade
   * imports — listed in KNOWN_PACKAGE_CYCLES).
   */
  migration: ["core", "engines", "infrastructure", "migration", "shared", "capabilities"],
  intelligence: ["discovery", "intelligence", "shared"],
  /**
   * cri remains primary SoT for non-extracted modules. B18 allows cri→capabilities
   * for compatibility re-exports of extracted leaves (transitional strangler cycle
   * with capabilities→cri façade imports — listed in KNOWN_PACKAGE_CYCLES).
   */
  cri: ["cri", "shared", "capabilities"],
  /**
   * B55: cvr→capabilities for compatibility re-exports of extracted Assurance
   * leaves (transitional strangler cycle with capabilities→cvr façade imports —
   * listed in KNOWN_PACKAGE_CYCLES).
   */
  cvr: ["cvr", "shared", "capabilities"],
  /**
   * Capability façades may reach their SoT packages + shared.
   * B42: capabilities→core for discovery CBOM bridge leaf.
   * B47: capabilities→infrastructure for PQM dependency-map leaf (cert/TLS inventory
   * types already consumed via migration→infrastructure; SoT moved under capabilities/pqc_migration).
   * B49: rollback leaf keeps capabilities→core (crypto/policy) + capabilities→migration
   * (LegacyRsaBlob type from execution); guidance ≠ cutover.
   * SoT packages must not import capabilities (cycle avoidance) except known
   * strangler compat re-exports listed in KNOWN_PACKAGE_CYCLES.
   */
  capabilities: [
    "capabilities",
    "core",
    "cri",
    "cvr",
    "discovery",
    "engines",
    "infrastructure",
    "migration",
    "shared",
  ],
  shared: ["shared"],
  integrations: ["integrations", "shared"],
  /**
   * CBOM gold / property-bag harnesses score B→wire via capabilities/discovery.
   */
  bench: ["core", "bench", "shared", "capabilities"],
  benchmarks: ["core", "migration", "benchmarks", "shared"],
};

/** Known Phase-0 violating edges (frozen). Growth = failure. */
export const ALLOWLISTED_VIOLATING_EDGES: readonly {
  from: BoundaryPackage;
  to: BoundaryPackage;
  ledgerId: string;
  rationale: string;
}[] = [
  {
    from: "core",
    to: "engines",
    ledgerId: "TX-DEP-001",
    rationale: "core/reporting and facades pull engines; invert later.",
  },
  {
    from: "core",
    to: "migration",
    ledgerId: "TX-DEP-002",
    rationale: "evidence/reporting/audit import migration discovery+assessment (platform→capability).",
  },
  {
    from: "cri",
    to: "cvr",
    ledgerId: "TX-DEP-003",
    rationale: "A1 custody live broker client uses cvr/evidence-broker.",
  },
  {
    from: "cri",
    to: "discovery",
    ledgerId: "TX-DEP-004",
    rationale: "CRI impact/path touches discovery types; extract shared asset contract later.",
  },
  {
    from: "cri",
    to: "migration",
    ledgerId: "TX-DEP-005",
    rationale: "ops-process-lock reuses migration/assurance lock+paths.",
  },
  // TX-DEP-006 (cvr→migration) cleared by B62: store SoT moved under
  // capabilities/assurance and now uses allowlisted capabilities→migration.
  {
    from: "core",
    to: "capabilities",
    ledgerId: "TX-DEP-007",
    rationale:
      "COMPLETION-01: core/security-assessment/maturity-exit-claims tip floors import live PQM/discovery/RI SoT under capabilities (honesty diagnose). Invert later when floors move out of core; do not fake empty graph.",
  },
  {
    from: "core",
    to: "discovery",
    ledgerId: "TX-DEP-008",
    rationale:
      "COMPLETION-01: maturity-exit-claims PKCS12 hygiene floor imports discovery/collectors/pkcs12-parse. Keep allowlisted until floor extract; no silent hide of edge.",
  },
];

/** Known package-level cycles observed at Phase 0 baseline HEAD (+ B18 transitional). */
export const KNOWN_PACKAGE_CYCLES: readonly string[] = [
  "core>engines>core",
  "core>engines>discovery>core",
  "core>engines>discovery>infrastructure>core",
  "core>engines>migration>core",
  "engines>migration>engines",
  /** B18: cri compat re-export of extracted leaf ↔ capabilities façade imports from cri. */
  "cri>capabilities>cri",
  /** B32: discovery compat re-export of extracted leaf ↔ capabilities façade (and existing cri/engines paths). */
  "discovery>capabilities>discovery",
  "discovery>capabilities>cri>discovery",
  "engines>discovery>capabilities>engines",
  "engines>discovery>capabilities>cri>cvr>migration>engines",
  "core>engines>discovery>capabilities>cri>cvr>migration>core",
  "core>engines>discovery>capabilities>cri>cvr>migration>infrastructure>core",
  /** B42: capabilities→core for CBOM bridge leaf shortens the strangler cycle. */
  "core>engines>discovery>capabilities>core",
  /** B43: migration compat re-export of extracted PQM leaf ↔ capabilities façade. */
  "migration>capabilities>migration",
  /** B43: longer strangler via cri/cvr after migration→capabilities opens. */
  "capabilities>cri>cvr>migration>capabilities",
  /** B55: cvr compat re-export of extracted Assurance leaf ↔ capabilities façade. */
  "cvr>capabilities>cvr",
  /** B55: shortened strangler via cri after cvr→capabilities opens. */
  "capabilities>cri>cvr>capabilities",
  /** B62: store leaf opens capabilities→migration; shortens prior cri/cvr/migration stranglers. */
  "engines>discovery>capabilities>cri>migration>engines",
  "core>engines>discovery>capabilities>cri>migration>core",
  "core>engines>discovery>capabilities>cri>migration>infrastructure>core",
  "capabilities>cri>migration>capabilities",
  /** B67: engines compat re-export of extracted RES maturity leaf opens engines→capabilities. */
  "engines>capabilities>engines",
  "core>engines>capabilities>core",
  "core>engines>capabilities>cri>discovery>infrastructure>core",
  "core>engines>capabilities>cri>migration>core",
  "engines>capabilities>cri>migration>engines",
  /** COMPLETION-01: core→capabilities tip-floor SoT imports shorten strangler. */
  "core>capabilities>core",
  "core>capabilities>cri>discovery>infrastructure>core",
  "core>capabilities>cri>migration>core",
];

const IMPORT_RE = /(?:from\s+|import\s*\(|require\s*\()\s*['"]([^'"]+)['"]/g;
const REL_RE = /^\.\.?(\/|$)/;
const ROOT = process.cwd();

function walk(dir: string, out: string[] = []): string[] {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      ent.name === "node_modules" ||
      ent.name === ".git" ||
      ent.name === ".next" ||
      ent.name === "coverage" ||
      ent.name === "videos" ||
      ent.name === "assets" ||
      ent.name === "docs" ||
      ent.name === "examples" ||
      ent.name === "tests"
    ) {
      continue;
    }
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (/\.(ts|tsx|mts|cts)$/.test(ent.name) && !ent.name.endsWith(".d.ts")) out.push(p);
  }
  return out;
}

function topOf(file: string): BoundaryPackage | null {
  const rel = path.relative(ROOT, file).split(path.sep)[0];
  return (BOUNDARY_PACKAGES as readonly string[]).includes(rel)
    ? (rel as BoundaryPackage)
    : null;
}

function resolveImportTop(fromFile: string, spec: string): BoundaryPackage | null {
  if (spec.startsWith("@/")) return "src";
  if (spec.startsWith("@core/")) return "core";
  if (spec.startsWith("@migration/")) return "migration";
  if (spec.startsWith("@shared/")) return "shared";
  if (!REL_RE.test(spec)) {
    const first = spec.split("/")[0];
    return (BOUNDARY_PACKAGES as readonly string[]).includes(first)
      ? (first as BoundaryPackage)
      : null;
  }
  const base = path.resolve(path.dirname(fromFile), spec);
  const candidates = ["", ".ts", ".tsx", ".mts", ".js", "/index.ts", "/index.tsx"];
  for (const c of candidates) {
    const p = base + c;
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return topOf(p);
  }
  if (fs.existsSync(base) && fs.statSync(base).isDirectory()) return topOf(base);
  const rel = path.relative(ROOT, base);
  if (!rel.startsWith("..")) {
    const first = rel.split(path.sep)[0];
    return (BOUNDARY_PACKAGES as readonly string[]).includes(first)
      ? (first as BoundaryPackage)
      : null;
  }
  return null;
}

export interface EdgeCount {
  from: BoundaryPackage;
  to: BoundaryPackage;
  count: number;
}

export interface BoundaryScanResult {
  head: string;
  /** Sum of cross-package import edges (from !== to) on this tip. */
  crossPackageEdgeCount: number;
  /** Phase 0 / pre-shared baseline (constant); tip may be higher after B02+. */
  phase0CrossPackageEdgeCount: typeof PHASE0_CROSS_PACKAGE_EDGE_COUNT;
  edgeCounts: EdgeCount[];
  violatingEdges: EdgeCount[];
  unexpectedViolations: EdgeCount[];
  missingAllowlistEdges: { from: BoundaryPackage; to: BoundaryPackage; ledgerId: string }[];
  packageCycles: string[];
  unexpectedCycles: string[];
  missingSot: { concept: string; path: string; missingSymbols: string[] }[];
}

function cycleKey(cycle: string[]): string {
  return cycle.join(">");
}

/** Rotation-invariant identity for package cycles (order of BOUNDARY_PACKAGES must not invent “new” cycles). */
export function normalizeCycleKey(cycleKeyStr: string): string {
  const parts = cycleKeyStr.split(">").slice(0, -1);
  return [...new Set(parts)].sort().join("|");
}

function findPackageCycles(matrix: Record<string, Record<string, number>>): string[] {
  const nodes = BOUNDARY_PACKAGES as readonly BoundaryPackage[];
  const adj: Record<string, BoundaryPackage[]> = {};
  for (const a of nodes) {
    adj[a] = nodes.filter((b) => a !== b && (matrix[a]?.[b] ?? 0) > 0);
  }
  const cycles: string[] = [];
  const stack: BoundaryPackage[] = [];
  const inStack = new Set<string>();
  const seen = new Set<string>();

  function dfs(n: BoundaryPackage): void {
    if (inStack.has(n)) {
      const i = stack.indexOf(n);
      cycles.push(cycleKey([...stack.slice(i), n]));
      return;
    }
    if (seen.has(n)) return;
    seen.add(n);
    inStack.add(n);
    stack.push(n);
    for (const m of adj[n] ?? []) dfs(m);
    stack.pop();
    inStack.delete(n);
  }

  for (const n of nodes) dfs(n);

  const uniq: string[] = [];
  const keys = new Set<string>();
  for (const c of cycles) {
    const parts = c.split(">").slice(0, -1);
    const norm = [...new Set(parts)].sort().join("|");
    if (!keys.has(norm)) {
      keys.add(norm);
      uniq.push(c);
    }
  }
  return uniq;
}

/** Shared-domain SoT symbols are fixed JS identifiers — never attacker input. */
const JS_IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function isJsIdentifier(symbol: string): boolean {
  return JS_IDENTIFIER.test(symbol);
}

function hasIdentBoundary(text: string, end: number): boolean {
  const after = end >= text.length ? "" : text[end]!;
  return after === "" || !/[A-Za-z0-9_$]/.test(after);
}

/**
 * Detect whether `filePath` exports `symbol` without constructing a RegExp from
 * the symbol string (avoids Semgrep detect-non-literal-regexp / ReDoS class).
 */
export function fileExportsSymbol(filePath: string, symbol: string): boolean {
  if (!fs.existsSync(filePath)) return false;
  if (!isJsIdentifier(symbol)) return false;
  const text = fs.readFileSync(filePath, "utf8");

  // Prefer longer `export <keyword> Symbol` needles first so short `export Symbol`
  // does not false-positive on keyword prefixes.
  const directForms = [
    `export async function ${symbol}`,
    `export interface ${symbol}`,
    `export function ${symbol}`,
    `export type ${symbol}`,
    `export class ${symbol}`,
    `export const ${symbol}`,
    `export enum ${symbol}`,
    `export ${symbol}`,
  ];
  for (const form of directForms) {
    let from = 0;
    while (from < text.length) {
      const i = text.indexOf(form, from);
      if (i === -1) break;
      const end = i + form.length;
      if (hasIdentBoundary(text, end)) return true;
      from = i + 1;
    }
  }

  // `export { foo, bar as baz }` / `export type { … }` brace lists
  let search = 0;
  while (search < text.length) {
    const start = text.indexOf("export", search);
    if (start === -1) break;
    let cursor = start + "export".length;
    while (cursor < text.length && /\s/.test(text[cursor]!)) cursor += 1;
    if (text.startsWith("type", cursor)) {
      cursor += 4;
      while (cursor < text.length && /\s/.test(text[cursor]!)) cursor += 1;
    }
    if (text[cursor] !== "{") {
      search = start + 6;
      continue;
    }
    const braceEnd = text.indexOf("}", cursor + 1);
    if (braceEnd === -1) {
      search = start + 6;
      continue;
    }
    const inside = text.slice(cursor + 1, braceEnd);
    for (const part of inside.split(",")) {
      const trimmed = part.trim();
      if (!trimmed) continue;
      const withoutType = trimmed.startsWith("type ")
        ? trimmed.slice(5).trim()
        : trimmed;
      const [left, right] = withoutType.split(/\bas\b/);
      const candidates = [left, right]
        .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
        .map((x) => x.trim().split(/\s+/)[0] ?? "");
      if (candidates.includes(symbol)) return true;
    }
    search = braceEnd + 1;
  }

  return false;
}

export function scanBoundaries(root: string = ROOT): BoundaryScanResult {
  const head = execSync("git rev-parse HEAD", { cwd: root }).toString().trim();
  const files = walk(root);
  const matrix: Record<string, Record<string, number>> = {};
  for (const a of BOUNDARY_PACKAGES) {
    matrix[a] = {};
    for (const b of BOUNDARY_PACKAGES) matrix[a][b] = 0;
  }

  for (const file of files) {
    const from = topOf(file);
    if (!from) continue;
    const text = fs.readFileSync(file, "utf8");
    IMPORT_RE.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = IMPORT_RE.exec(text))) {
      const to = resolveImportTop(file, m[1]);
      if (!to) continue;
      matrix[from][to] = (matrix[from][to] ?? 0) + 1;
    }
  }

  const edgeCounts: EdgeCount[] = [];
  for (const from of BOUNDARY_PACKAGES) {
    for (const to of BOUNDARY_PACKAGES) {
      const count = matrix[from][to] ?? 0;
      if (count > 0) edgeCounts.push({ from, to, count });
    }
  }

  const allow = new Set(ALLOWLISTED_VIOLATING_EDGES.map((e) => `${e.from}->${e.to}`));
  const violatingEdges: EdgeCount[] = [];
  const unexpectedViolations: EdgeCount[] = [];

  for (const edge of edgeCounts) {
    if (edge.from === edge.to) continue;
    const allowed = IDEAL_ALLOWED_EDGES[edge.from] ?? [];
    if (allowed.includes(edge.to)) continue;
    violatingEdges.push(edge);
    if (!allow.has(`${edge.from}->${edge.to}`)) unexpectedViolations.push(edge);
  }

  const presentViolating = new Set(violatingEdges.map((e) => `${e.from}->${e.to}`));
  const missingAllowlistEdges = ALLOWLISTED_VIOLATING_EDGES.filter(
    (e) => !presentViolating.has(`${e.from}->${e.to}`),
  ).map((e) => ({ from: e.from, to: e.to, ledgerId: e.ledgerId }));

  const packageCycles = findPackageCycles(matrix);
  const knownNorm = new Set(KNOWN_PACKAGE_CYCLES.map(normalizeCycleKey));
  const unexpectedCycles = packageCycles.filter(
    (c) => !knownNorm.has(normalizeCycleKey(c)),
  );

  const missingSot = SHARED_DOMAIN_SOT.map((sot) => {
    const abs = path.join(root, sot.path);
    const missingSymbols = sot.symbols.filter((sym) => !fileExportsSymbol(abs, sym));
    const pathMissing = !fs.existsSync(abs);
    return {
      concept: sot.concept,
      path: sot.path,
      missingSymbols: pathMissing ? ["<file missing>", ...sot.symbols] : missingSymbols,
    };
  }).filter((x) => x.missingSymbols.length > 0);

  const crossPackageEdgeCount = edgeCounts
    .filter((e) => e.from !== e.to)
    .reduce((n, e) => n + e.count, 0);

  return {
    head,
    crossPackageEdgeCount,
    phase0CrossPackageEdgeCount: PHASE0_CROSS_PACKAGE_EDGE_COUNT,
    edgeCounts,
    violatingEdges,
    unexpectedViolations,
    missingAllowlistEdges,
    packageCycles,
    unexpectedCycles,
    missingSot,
  };
}

export function assertBoundaries(result: BoundaryScanResult = scanBoundaries()): void {
  if (result.unexpectedViolations.length > 0) {
    throw new Error(
      `Unexpected cross-capability import edges: ${result.unexpectedViolations
        .map((e) => `${e.from}->${e.to}(${e.count})`)
        .join(", ")}`,
    );
  }
  if (result.unexpectedCycles.length > 0) {
    throw new Error(`Unexpected package cycles: ${result.unexpectedCycles.join(" | ")}`);
  }
  if (result.missingSot.length > 0) {
    throw new Error(
      `Shared-domain SoT gaps: ${result.missingSot
        .map((m) => `${m.concept} @ ${m.path} missing ${m.missingSymbols.join(",")}`)
        .join(" ; ")}`,
    );
  }
}

function main(): void {
  const result = scanBoundaries();
  const summary = {
    slices: [
      CRI_TRANSFORM_BOUNDARY_SLICE,
      CRI_TRANSFORM_SHARED_DOMAIN_SLICE,
      CRI_TRANSFORM_PARAMETER_IDENTITY_SLICE,
      CRI_TRANSFORM_INVENTORY_IDENTITY_SLICE,
      CRI_TRANSFORM_EVIDENCE_PROVENANCE_SLICE,
      CRI_TRANSFORM_STANDARDS_REGISTRY_SLICE,
      CRI_TRANSFORM_AUTHORIZATION_SLICE,
      CRI_TRANSFORM_RISK_POSTURE_SLICE,
      CRI_TRANSFORM_HYBRID_COMPOSITION_SLICE,
      CRI_TRANSFORM_MIGRATION_PHASE_SLICE,
      CRI_TRANSFORM_TRUST_CLASS_CONSUMER_SLICE,
      CRI_TRANSFORM_RI_EXTRACTION_SLICE,
      CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE,
      CRI_TRANSFORM_PQM_EXTRACTION_SLICE,
      CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE,
      CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE,
      CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE,
      CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE,
      CRI_TRANSFORM_RESILIENCE_LEAF_RISK_ENGINE_SLICE,
      CRI_TRANSFORM_APPS_CLI_SLICE,
      CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE,
      CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE,
      CRI_TRANSFORM_RI_LEAF_IDS_SLICE,
      CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE,
      CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE,
      CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE,
      CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE,
      CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE,
      CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE,
      CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE,
      CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE,
      CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE,
      CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE,
      CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE,
      CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE,
      CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE,
      CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE,
      CRI_TRANSFORM_PQM_LEAF_DESTINATION_PROFILE_SLICE,
      CRI_TRANSFORM_PQM_LEAF_HISTORICAL_PLAYBOOK_SLICE,
      CRI_TRANSFORM_PQM_LEAF_PLANNING_SLICE,
      CRI_TRANSFORM_PQM_LEAF_DEPENDENCY_MAP_SLICE,
      CRI_TRANSFORM_PQM_LEAF_INVENTORY_IDENTITY_SLICE,
      CRI_TRANSFORM_PQM_LEAF_ROLLBACK_SLICE,
      CRI_TRANSFORM_PQM_LEAF_VALIDATION_SLICE,
      CRI_TRANSFORM_PQM_LEAF_RECOVERY_SLICE,
      CRI_TRANSFORM_PQM_LEAF_TARGETS_SLICE,
      CRI_TRANSFORM_PQM_LEAF_READINESS_TYPES_SLICE,
      CRI_TRANSFORM_PQM_LEAF_VALIDATION_SUITE_SLICE,
      CRI_TRANSFORM_PQM_LEAF_PILOT_SLICE,
      CRI_TRANSFORM_PQM_LEAF_ORCHESTRATION_SLICE,
      CRI_TRANSFORM_PQM_LEAF_ESTATE_SLICE,
      CRI_TRANSFORM_PQM_LEAF_BIND_ASSURANCE_SLICE,
    ],
    head: result.head,
    crossPackageEdgeCount: result.crossPackageEdgeCount,
    phase0CrossPackageEdgeCount: result.phase0CrossPackageEdgeCount,
    violatingEdges: result.violatingEdges,
    unexpectedViolations: result.unexpectedViolations,
    missingAllowlistEdges: result.missingAllowlistEdges,
    packageCycles: result.packageCycles,
    unexpectedCycles: result.unexpectedCycles,
    missingSot: result.missingSot,
    ownershipCount: PACKAGE_OWNERSHIP.length,
    sharedDomainSotCount: SHARED_DOMAIN_SOT.length,
  };
  console.log(JSON.stringify(summary, null, 2));
  assertBoundaries(result);
  console.error(
    `${CRI_TRANSFORM_BOUNDARY_SLICE}+${CRI_TRANSFORM_SHARED_DOMAIN_SLICE}+${CRI_TRANSFORM_PARAMETER_IDENTITY_SLICE}+${CRI_TRANSFORM_INVENTORY_IDENTITY_SLICE}+${CRI_TRANSFORM_EVIDENCE_PROVENANCE_SLICE}+${CRI_TRANSFORM_STANDARDS_REGISTRY_SLICE}+${CRI_TRANSFORM_AUTHORIZATION_SLICE}+${CRI_TRANSFORM_RISK_POSTURE_SLICE}+${CRI_TRANSFORM_HYBRID_COMPOSITION_SLICE}+${CRI_TRANSFORM_MIGRATION_PHASE_SLICE}+${CRI_TRANSFORM_TRUST_CLASS_CONSUMER_SLICE}+${CRI_TRANSFORM_RI_EXTRACTION_SLICE}+${CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE}+${CRI_TRANSFORM_PQM_EXTRACTION_SLICE}+${CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE}+${CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE}+${CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE}+${CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE}+${CRI_TRANSFORM_RESILIENCE_LEAF_RISK_ENGINE_SLICE}+${CRI_TRANSFORM_APPS_CLI_SLICE}+${CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE}+${CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE}+${CRI_TRANSFORM_RI_LEAF_IDS_SLICE}+${CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE}+${CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE}+${CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE}+${CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE}+${CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE}+${CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE}+${CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE}+${CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE}+${CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE}+${CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE}+${CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE}+${CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE}+${CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE}+${CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE}+${CRI_TRANSFORM_PQM_LEAF_DESTINATION_PROFILE_SLICE}+${CRI_TRANSFORM_PQM_LEAF_HISTORICAL_PLAYBOOK_SLICE}+${CRI_TRANSFORM_PQM_LEAF_PLANNING_SLICE}+${CRI_TRANSFORM_PQM_LEAF_DEPENDENCY_MAP_SLICE}+${CRI_TRANSFORM_PQM_LEAF_INVENTORY_IDENTITY_SLICE}+${CRI_TRANSFORM_PQM_LEAF_ROLLBACK_SLICE}+${CRI_TRANSFORM_PQM_LEAF_VALIDATION_SLICE}+${CRI_TRANSFORM_PQM_LEAF_RECOVERY_SLICE}+${CRI_TRANSFORM_PQM_LEAF_TARGETS_SLICE}+${CRI_TRANSFORM_PQM_LEAF_READINESS_TYPES_SLICE}+${CRI_TRANSFORM_PQM_LEAF_VALIDATION_SUITE_SLICE}+${CRI_TRANSFORM_PQM_LEAF_PILOT_SLICE}+${CRI_TRANSFORM_PQM_LEAF_ORCHESTRATION_SLICE}+${CRI_TRANSFORM_PQM_LEAF_ESTATE_SLICE}+${CRI_TRANSFORM_PQM_LEAF_BIND_ASSURANCE_SLICE}: OK`,
  );
}

const isDirect =
  typeof process.argv[1] === "string" &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirect) {
  main();
}

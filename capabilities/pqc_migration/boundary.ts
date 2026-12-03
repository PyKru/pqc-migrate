/**
 * CRI-PQM capability package boundary (CRI-TRANSFORM-01-B14 / TX-P5-PQM first
 * slice + B43–B54 + B75–B78 reversible leaves).
 *
 * B14 established the package boundary + façade. B43+ perform reversible leaf
 * extracts into this package with compatibility re-exports at old `migration/`
 * paths. B75–B78 continue isolatable heavy-dep PQM leaves (pilot,
 * orchestration, estate, bind-assurance).
 *
 * Normative separations for this slice:
 * - **Planning ≠ execution**
 * - **Execution ≠ production cutover**
 * - Façade never authorizes production cryptographic migration or automatic
 *   key rotation (product holds unchanged).
 */

export const CRI_TRANSFORM_PQM_EXTRACTION_SLICE = "CRI-TRANSFORM-01-B14" as const;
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

export const CRI_PQM_CAPABILITY_ID = "CRI-PQM" as const;

export const CRI_PQM_EXTRACTION = {
  slice: CRI_TRANSFORM_PQM_EXTRACTION_SLICE,
  ledgerTask: "TX-P5-PQM",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  /** Existing monolithic home — remains SoT for non-extracted modules. */
  sourcePackage: "migration",
  /** Extraction home for the capability façade + extracted leaves. */
  targetPackage: "capabilities/pqc_migration",
  status: "BOUNDARY_FACADE" as const,
  /** B43+: reversible leaf extracts; not a mass move. */
  movesPerformed: true,
  mergesDualInventory: false,
  /** Planning outputs are not execution jobs. */
  planningImpliesExecution: false,
  /** Lab/demo execution paths are not production cutover. */
  executionImpliesCutover: false,
  /** Façade never grants production migrate / auto key rotation. */
  authorizesProductionMigration: false,
} as const;

export const CRI_PQM_LEAF_EXTRACT_ASSESSMENT = {
  slice: CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B43-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "assessment",
  fromPath: "migration/assessment/index.ts",
  toPath: "capabilities/pqc_migration/assessment.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Assessment scoring is not an execution or cutover grant. */
  assessmentImpliesCutover: false,
} as const;

export type CriPqmExtractionStatus = typeof CRI_PQM_EXTRACTION.status;
export const CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE = {
  slice: CRI_TRANSFORM_PQM_LEAF_DESTINATION_PROFILE_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B44-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "destination-profile",
  fromPath: "migration/planning/destination-profile.ts",
  toPath: "capabilities/pqc_migration/destination-profile.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Destination profile / wave sequencing is not an execution or cutover grant. */
  planningImpliesCutover: false,
  autoReplaceCerts: false,
} as const;

export type CriPqmLeafExtractAssessmentStatus =
  typeof CRI_PQM_LEAF_EXTRACT_ASSESSMENT.status;
export const CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK = {
  slice: CRI_TRANSFORM_PQM_LEAF_HISTORICAL_PLAYBOOK_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B45-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "historical-playbook",
  fromPath: "migration/planning/historical-playbook.ts",
  toPath: "capabilities/pqc_migration/historical-playbook.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Break-glass / historical playbook is not an execution or cutover grant. */
  planningImpliesCutover: false,
  /** Rewrap does not un-leak past harvests; ML-KEM alone cannot open historical RSA. */
  unLeaksPastHarvests: false,
} as const;

export type CriPqmLeafExtractDestinationProfileStatus =
  typeof CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE.status;
export const CRI_PQM_LEAF_EXTRACT_PLANNING = {
  slice: CRI_TRANSFORM_PQM_LEAF_PLANNING_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B46-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "planning",
  fromPath: "migration/planning/index.ts",
  toPath: "capabilities/pqc_migration/planning.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** MigrationPlan output is not an execution or cutover grant. */
  planningImpliesExecution: false,
  planningImpliesCutover: false,
} as const;

export type CriPqmLeafExtractHistoricalPlaybookStatus =
  typeof CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.status;
export const CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP = {
  slice: CRI_TRANSFORM_PQM_LEAF_DEPENDENCY_MAP_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B47-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "dependency-map",
  fromPath: "migration/planning/dependency-map.ts",
  toPath: "capabilities/pqc_migration/dependency-map.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Dependency-map / sequencing report is not an execution or cutover grant. */
  planningImpliesCutover: false,
  autoReplaceCerts: false,
} as const;

export type CriPqmLeafExtractPlanningStatus =
  typeof CRI_PQM_LEAF_EXTRACT_PLANNING.status;
export const CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY = {
  slice: CRI_TRANSFORM_PQM_LEAF_INVENTORY_IDENTITY_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B48-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "inventory-identity",
  fromPath: "migration/discovery/inventory-identity.ts",
  toPath: "capabilities/pqc_migration/inventory-identity.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Model A labels only; Model B helpers present solely for refuseCrossModelMerge. */
  preservesModelAInventoryLabels: true,
} as const;

export type CriPqmLeafExtractDependencyMapStatus =
  typeof CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.status;
export type CriPqmLeafExtractInventoryIdentityStatus =
  typeof CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY.status;
export const CRI_PQM_LEAF_EXTRACT_ROLLBACK = {
  slice: CRI_TRANSFORM_PQM_LEAF_ROLLBACK_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B49-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "rollback",
  fromPath: "migration/rollback/index.ts",
  toPath: "capabilities/pqc_migration/rollback.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Guidance strings only — not an automatic restore trigger. */
  guidanceImpliesAutomaticRestore: false,
  /** Lab checkpoint restore is not production cutover / destructive delete. */
  restoreImpliesCutover: false,
  destructiveByDefault: false,
} as const;

export type CriPqmLeafExtractRollbackStatus =
  typeof CRI_PQM_LEAF_EXTRACT_ROLLBACK.status;
export const CRI_PQM_LEAF_EXTRACT_VALIDATION = {
  slice: CRI_TRANSFORM_PQM_LEAF_VALIDATION_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B50-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "validation",
  fromPath: "migration/validation/index.ts",
  toPath: "capabilities/pqc_migration/validation.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Lab/interop round-trip proof is not a production cutover grant. */
  proofImpliesCutover: false,
  /** Proof does not authorize production migrate / key rotation. */
  proofAuthorizesProductionMigration: false,
} as const;

export type CriPqmLeafExtractValidationStatus =
  typeof CRI_PQM_LEAF_EXTRACT_VALIDATION.status;
export const CRI_PQM_LEAF_EXTRACT_RECOVERY = {
  slice: CRI_TRANSFORM_PQM_LEAF_RECOVERY_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B51-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "recovery",
  fromPath: "migration/recovery/index.ts",
  toPath: "capabilities/pqc_migration/recovery.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Lab backup/restore drills are not a production cutover grant. */
  recoveryImpliesCutover: false,
  /** Recovery never auto-deletes retained legacy material. */
  destructiveByDefault: false,
} as const;

export type CriPqmLeafExtractRecoveryStatus =
  typeof CRI_PQM_LEAF_EXTRACT_RECOVERY.status;
export const CRI_PQM_LEAF_EXTRACT_TARGETS = {
  slice: CRI_TRANSFORM_PQM_LEAF_TARGETS_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B52-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "targets",
  fromPath: "migration/workflows/targets.ts",
  toPath: "capabilities/pqc_migration/targets.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Target workflow plans are not execution or cutover grants. */
  planningImpliesCutover: false,
  /** Hybrid remains transition-only; Wave D never auto-replaces certs. */
  autoReplaceProductionCerts: false,
  hybridRole: "transition-only" as const,
} as const;

export type CriPqmLeafExtractTargetsStatus =
  typeof CRI_PQM_LEAF_EXTRACT_TARGETS.status;
export const CRI_PQM_LEAF_EXTRACT_READINESS_TYPES = {
  slice: CRI_TRANSFORM_PQM_LEAF_READINESS_TYPES_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B53-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "readiness-types",
  fromPath: "migration/readiness/types.ts",
  toPath: "capabilities/pqc_migration/readiness-types.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Evidence type shapes only — not a production readiness claim. */
  typesImplyProductionReadiness: false,
  /** Not fleet orchestration; demo/local-first evidence shapes. */
  typesImplyFleetOrchestration: false,
} as const;

export type CriPqmLeafExtractReadinessTypesStatus =
  typeof CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.status;
export const CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE = {
  slice: CRI_TRANSFORM_PQM_LEAF_VALIDATION_SUITE_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B54-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "validation-suite",
  fromPath: "migration/validation/suite.ts",
  toPath: "capabilities/pqc_migration/validation-suite.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Lab/interop suite report is not a production cutover grant. */
  suiteImpliesCutover: false,
  /** Suite does not authorize production migrate / key rotation. */
  suiteAuthorizesProductionMigration: false,
} as const;

export type CriPqmLeafExtractValidationSuiteStatus =
  typeof CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE.status;
export const CRI_PQM_LEAF_EXTRACT_PILOT = {
  slice: CRI_TRANSFORM_PQM_LEAF_PILOT_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B75-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "pilot",
  fromPath: "migration/pilot/validate.ts",
  toPath: "capabilities/pqc_migration/pilot.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Lab/pilot estate validation is not a production cutover grant. */
  pilotImpliesCutover: false,
  /** Pilot does not authorize production migrate / key rotation. */
  pilotAuthorizesProductionMigration: false,
} as const;

export type CriPqmLeafExtractPilotStatus =
  typeof CRI_PQM_LEAF_EXTRACT_PILOT.status;
export const CRI_PQM_LEAF_EXTRACT_ORCHESTRATION = {
  slice: CRI_TRANSFORM_PQM_LEAF_ORCHESTRATION_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B76-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "orchestration",
  fromPath: "migration/orchestration/orchestrator.ts",
  toPath: "capabilities/pqc_migration/orchestration.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Lab/dry-run stage machine is not a production cutover grant. */
  orchestrationImpliesCutover: false,
  /** Does not authorize production migrate / key rotation. */
  orchestrationAuthorizesProductionMigration: false,
  /** Does not close the documented production-orchestration gap. */
  closesProductionOrchestrationGap: false,
} as const;

export type CriPqmLeafExtractOrchestrationStatus =
  typeof CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.status;
export const CRI_PQM_LEAF_EXTRACT_ESTATE = {
  slice: CRI_TRANSFORM_PQM_LEAF_ESTATE_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B77-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "estate",
  fromPath: "migration/estate/assess-enterprise.ts",
  toPath: "capabilities/pqc_migration/estate.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Lab/representative estate assessment is not a production cutover grant. */
  estateImpliesCutover: false,
  /** Estate assessment does not authorize production migrate / key rotation. */
  estateAuthorizesProductionMigration: false,
  /** Does not invent ACCEPTED_RISK owners or reopen EXTERNAL_HOLD. */
  inventsAcceptedRiskOwners: false,
} as const;

export type CriPqmLeafExtractEstateStatus =
  typeof CRI_PQM_LEAF_EXTRACT_ESTATE.status;
export const CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE = {
  slice: CRI_TRANSFORM_PQM_LEAF_BIND_ASSURANCE_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B78-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "bind-assurance",
  fromPath: "migration/readiness/bind-assurance.ts",
  toPath: "capabilities/pqc_migration/bind-assurance.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Local-first demo bind is not a production cutover grant. */
  bindImpliesCutover: false,
  /** Bind does not authorize production migrate / key rotation. */
  bindAuthorizesProductionMigration: false,
  /** Not production readiness or fleet orchestration. */
  bindImpliesProductionReadiness: false,
  bindImpliesFleetOrchestration: false,
  /** Does not invent ACCEPTED_RISK owners or reopen EXTERNAL_HOLD. */
  inventsAcceptedRiskOwners: false,
} as const;

export type CriPqmLeafExtractBindAssuranceStatus =
  typeof CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.status;

/** Hard-false helpers for cross-capability consumers. */
export function planningImpliesExecution(
  _extraction: typeof CRI_PQM_EXTRACTION = CRI_PQM_EXTRACTION,
): false {
  void _extraction;
  return false;
}

export function executionImpliesCutover(
  _extraction: typeof CRI_PQM_EXTRACTION = CRI_PQM_EXTRACTION,
): false {
  void _extraction;
  return false;
}

export function pqmFacadeAuthorizesProductionMigration(
  _extraction: typeof CRI_PQM_EXTRACTION = CRI_PQM_EXTRACTION,
): false {
  void _extraction;
  return false;
}

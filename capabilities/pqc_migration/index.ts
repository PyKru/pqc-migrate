/**
 * CRI-PQM capability façade (TX-P5-PQM / CRI-TRANSFORM-01-B14 + B43–B54 +
 * B75–B78 leaves).
 *
 * Curated re-exports from existing `migration/` SoT, plus extracted leaves
 * hosted under this package. Intentionally **not** a
 * `export * from "../../migration"` barrel.
 *
 * This façade surfaces **planning + assessment + Model A inventory labels +
 * rollback guidance + round-trip validation proof + validation suite +
 * checkpoint verify + target workflow plans + readiness evidence types +
 * lab pilot validation + dry-run orchestrator job controls + lab estate
 * assessment + local-first readiness→assurance bind** only. Execution /
 * cutover APIs (`migration/execution`) and full recovery backup stay off the
 * façade surface — planning ≠ execution ≠ production cutover. Pilot /
 * orchestration / estate / bind-assurance ≠ production cutover / migrate
 * authorization; orchestration does not close the production-orchestration
 * gap; bind ≠ production readiness / fleet orchestration.
 * `resumeOrchestrator` remains available from the leaf path for recovery
 * drills, not as a cutover grant on this façade.
 */

export {
  CRI_TRANSFORM_PQM_EXTRACTION_SLICE,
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
  CRI_PQM_CAPABILITY_ID,
  CRI_PQM_EXTRACTION,
  CRI_PQM_LEAF_EXTRACT_ASSESSMENT,
  CRI_PQM_LEAF_EXTRACT_DESTINATION_PROFILE,
  CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK,
  CRI_PQM_LEAF_EXTRACT_PLANNING,
  CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP,
  CRI_PQM_LEAF_EXTRACT_INVENTORY_IDENTITY,
  CRI_PQM_LEAF_EXTRACT_ROLLBACK,
  CRI_PQM_LEAF_EXTRACT_VALIDATION,
  CRI_PQM_LEAF_EXTRACT_RECOVERY,
  CRI_PQM_LEAF_EXTRACT_TARGETS,
  CRI_PQM_LEAF_EXTRACT_READINESS_TYPES,
  CRI_PQM_LEAF_EXTRACT_VALIDATION_SUITE,
  CRI_PQM_LEAF_EXTRACT_PILOT,
  CRI_PQM_LEAF_EXTRACT_ORCHESTRATION,
  CRI_PQM_LEAF_EXTRACT_ESTATE,
  CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE,
  planningImpliesExecution,
  executionImpliesCutover,
  pqmFacadeAuthorizesProductionMigration,
} from "./boundary";
export type {
  CriPqmExtractionStatus,
  CriPqmLeafExtractAssessmentStatus,
  CriPqmLeafExtractDestinationProfileStatus,
  CriPqmLeafExtractHistoricalPlaybookStatus,
  CriPqmLeafExtractPlanningStatus,
  CriPqmLeafExtractDependencyMapStatus,
  CriPqmLeafExtractInventoryIdentityStatus,
  CriPqmLeafExtractRollbackStatus,
  CriPqmLeafExtractValidationStatus,
  CriPqmLeafExtractRecoveryStatus,
  CriPqmLeafExtractTargetsStatus,
  CriPqmLeafExtractReadinessTypesStatus,
  CriPqmLeafExtractValidationSuiteStatus,
  CriPqmLeafExtractPilotStatus,
  CriPqmLeafExtractOrchestrationStatus,
  CriPqmLeafExtractEstateStatus,
  CriPqmLeafExtractBindAssuranceStatus,
} from "./boundary";

/** B48 leaf extract — dual-inventory Model A labels (no Model B merge; ADR 0002). */
export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_A,
  INVENTORY_SOT_MODEL_A,
  createModelAAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
} from "./inventory-identity";
export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
} from "./inventory-identity";

/** B43 leaf extract — assessment (risk posture / estate scoring; not a cutover grant). */
export {
  DEFAULT_WEIGHTS,
  RISK_POSTURES,
  RISK_POSTURE_BANNERS,
  parseRiskPosture,
  assessDiscovery,
  categorizeRisk,
  loadRiskWeights,
  isLongLivedRsaWrap,
  isClassicalOnlyTls,
  isRsaSignatureAuth,
  rsaUrgencyBoost,
} from "./assessment";
export type {
  RiskPosture,
  RiskWeights,
  AssessmentReport,
  AssessOptions,
  RiskCategory,
  AssetRisk,
  RsaUrgencyInventory,
  RsaUrgencyTopAsset,
  RsaUrgencyBriefing,
} from "./assessment";

/** B44 leaf extract — pure-PQ destination profile (hybrid transition-only; never auto-replace certs). */
export {
  PURE_PQ_DESTINATION,
  PURE_PQ_CUTOVER_WAVES,
  listClassicalDependencies,
  recommendedBridgePhase,
  purePqEndStateSummary,
} from "./destination-profile";
export type {
  HybridRole,
  SlhDsaRole,
  PurePqDestinationProfile,
  CutoverWaveId,
  CutoverWave,
  ClassicalDependencySummary,
} from "./destination-profile";

/** B45 leaf extract — historical RSA playbook (break-glass; does not un-leak past harvests). */
export {
  BREAK_GLASS_CHECKLIST,
  HISTORICAL_HONESTY,
  classifyDiscoveryRsaFindings,
  buildHistoricalRsaPlaybook,
} from "./historical-playbook";
export type {
  ClassifiedRsaFinding,
  BreakGlassChecklistItem,
  HistoricalRsaPlaybook,
} from "./historical-playbook";

/** B46 leaf extract — planning (MigrationPlan only; never executes wraps or cutover). */
export { planFromAssessment } from "./planning";
export type {
  MigrationPlan,
  PlanOptions,
} from "./planning";

/** B47 leaf extract — dependency map / sequencing (never auto-replace certs). */
export {
  buildDependencyMap,
  buildSequencingReport,
} from "./dependency-map";
export type {
  DependencyNode,
  DependencyEdge,
  DependencyMap,
  SequencingReport,
} from "./dependency-map";

/** B49 leaf extract — rollback *guidance* only (not an automatic restore trigger). */
export { rollbackGuidance } from "./rollback";

/** B50 leaf extract — lab/interop round-trip proof (not a cutover grant). */
export { roundTripProof } from "./validation";

/** B54 leaf extract — expanded validation suite report (not a cutover grant). */
export { runValidationSuite } from "./validation-suite";
export type { ValidationSuiteReport } from "./validation-suite";

/** B51 leaf extract — checkpoint verify only (not backup/orchestrator resume cutover). */
export { verifyCheckpointRestore } from "./recovery";

/** B52 leaf extract — per-target workflow plans (never auto-replace certs; not cutover). */
export {
  planTargetMigration,
  migrationStatusFromOrchestrator,
} from "./targets";
export type {
  MigrationTargetKind,
  TargetMigrationPlan,
  MigrationStatusView,
} from "./targets";

/** B53 leaf extract — readiness evidence type shapes (not production readiness). */
export type {
  ReadinessArea,
  StepStatus,
  ReadinessStepResult,
  MigrationArchitectureLayer,
  ReadinessAssuranceBinding,
  MigrationReadinessReport,
} from "./readiness-types";

/** B75 leaf extract — lab/pilot estate validation (not a cutover grant). */
export { runPilotValidation } from "./pilot";
export type { PilotValidationResult } from "./pilot";

/**
 * B76 leaf extract — lab/dry-run orchestrator job controls (not a cutover
 * grant; does not close production-orchestration gap). Resume stays on the
 * leaf path for recovery drills.
 */
export {
  ORCHESTRATOR_STAGES,
  createOrchestratorJob,
  advanceOrchestrator,
  rollbackOrchestrator,
  orchestratorStatusView,
} from "./orchestration";
export type {
  OrchestratorStage,
  OrchestratorCheckpoint,
  OrchestratorJob,
} from "./orchestration";

/** B77 leaf extract — lab/representative estate assessment (not a cutover grant). */
export { assessEnterpriseEstate } from "./estate";
export type {
  EnterpriseEstateAssessment,
  EnterpriseEstateAssessOptions,
} from "./estate";

/**
 * B78 leaf extract — local-first readiness→assurance bind (not production
 * readiness / fleet orchestration / cutover).
 */
export { bindReadinessToAssurance } from "./bind-assurance";
export type {
  ReadinessAssuranceBindOptions,
  ReadinessAssuranceBindResult,
} from "./bind-assurance";

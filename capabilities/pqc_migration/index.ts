/**
 * CRI-PQM capability façade (TX-P5-PQM / CRI-TRANSFORM-01-B14 + B43 leaf).
 *
 * Curated re-exports from existing `migration/` SoT, plus extracted leaves
 * hosted under this package. Intentionally **not** a
 * `export * from "../../migration"` barrel.
 *
 * This façade surfaces **planning + assessment + Model A inventory labels**
 * only. Execution / cutover APIs (`migration/execution`) stay in SoT and are
 * **not** re-exported here — planning ≠ execution ≠ production cutover.
 */

export {
  CRI_TRANSFORM_PQM_EXTRACTION_SLICE,
  CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE,
  CRI_PQM_CAPABILITY_ID,
  CRI_PQM_EXTRACTION,
  CRI_PQM_LEAF_EXTRACT_ASSESSMENT,
  planningImpliesExecution,
  executionImpliesCutover,
  pqmFacadeAuthorizesProductionMigration,
} from "./boundary";
export type {
  CriPqmExtractionStatus,
  CriPqmLeafExtractAssessmentStatus,
} from "./boundary";

/** Dual-inventory Model A labels (PQM estate SoT). */
export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_A,
  INVENTORY_SOT_MODEL_A,
  createModelAAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
} from "../../migration/discovery/inventory-identity";
export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
} from "../../migration/discovery/inventory-identity";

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

/** Planning — produces MigrationPlan; never executes wraps or cutover. */
export { planFromAssessment } from "../../migration/planning";
export type {
  MigrationPlan,
  PlanOptions,
} from "../../migration/planning";

/** Rollback *guidance* only (not an automatic restore trigger). */
export { rollbackGuidance } from "../../migration/rollback";

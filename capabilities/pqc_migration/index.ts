/**
 * CRI-PQM capability façade (TX-P5-PQM first slice / CRI-TRANSFORM-01-B14).
 *
 * Curated re-exports from existing `migration/` SoT. Intentionally **not** a
 * `export * from "../../migration"` barrel.
 *
 * This façade surfaces **planning + assessment + Model A inventory labels**
 * only. Execution / cutover APIs (`migration/execution`) stay in SoT and are
 * **not** re-exported here — planning ≠ execution ≠ production cutover.
 */

export {
  CRI_TRANSFORM_PQM_EXTRACTION_SLICE,
  CRI_PQM_CAPABILITY_ID,
  CRI_PQM_EXTRACTION,
  planningImpliesExecution,
  executionImpliesCutover,
  pqmFacadeAuthorizesProductionMigration,
} from "./boundary";
export type { CriPqmExtractionStatus } from "./boundary";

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

/** Assessment (risk posture / estate scoring) — not a cutover grant. */
export {
  DEFAULT_WEIGHTS,
  RISK_POSTURES,
  parseRiskPosture,
  assessDiscovery,
  categorizeRisk,
} from "../../migration/assessment";
export type {
  RiskPosture,
  RiskWeights,
  AssessmentReport,
  AssessOptions,
  RiskCategory,
} from "../../migration/assessment";

/** Planning — produces MigrationPlan; never executes wraps or cutover. */
export { planFromAssessment } from "../../migration/planning";
export type {
  MigrationPlan,
  PlanOptions,
} from "../../migration/planning";

/** Rollback *guidance* only (not an automatic restore trigger). */
export { rollbackGuidance } from "../../migration/rollback";

/**
 * CRI-Discovery capability façade (TX-P4-DISC first slice / CRI-TRANSFORM-01-B13).
 *
 * Curated re-exports from existing `discovery/` SoT. Intentionally **not** a
 * `export * from "../../discovery"` barrel. Does not merge Model A estate types
 * with Model B CBOM inventory (ADR 0002).
 */

export {
  CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE,
  CRI_DISCOVERY_CAPABILITY_ID,
  CRI_DISCOVERY_EXTRACTION,
} from "./boundary";
export type { CriDiscoveryExtractionStatus } from "./boundary";

/** Dual-inventory Model B labels (shared-domain façade already on discovery). */
export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_B,
  INVENTORY_SOT_MODEL_B,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
} from "../../discovery/inventory-identity";
export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
} from "../../discovery/inventory-identity";

/** Core discovery orchestration surface. */
export { listCollectors, runDiscovery } from "../../discovery/orchestrator";

/** Classification helpers used by collectors / reports. */
export {
  familyOf,
  classifyQuantum,
  applyClassification,
} from "../../discovery/classify";

/** Priority guidance (recommendations only — not a production cutover grant). */
export { explainMigrationPriority } from "../../discovery/prioritize";
export type { MigrationRecommendation } from "../../discovery/prioritize";

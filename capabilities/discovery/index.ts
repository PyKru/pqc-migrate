/**
 * CRI-Discovery capability façade (TX-P4-DISC / CRI-TRANSFORM-01-B13 + B32 leaf).
 *
 * Curated re-exports from existing `discovery/` SoT, plus extracted leaves
 * hosted under this package. Intentionally **not** a
 * `export * from "../../discovery"` barrel. Does not merge Model A estate types
 * with Model B CBOM inventory (ADR 0002).
 */

export {
  CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE,
  CRI_DISCOVERY_CAPABILITY_ID,
  CRI_DISCOVERY_EXTRACTION,
  CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS,
} from "./boundary";
export type {
  CriDiscoveryExtractionStatus,
  CriDiscoveryLeafExtractSafeFsStatus,
} from "./boundary";

/** B32 leaf extract — TOCTOU-safe filesystem helpers SoT now lives here. */
export {
  DiscoveryFsError,
  readFileNoFollowSync,
  readFileNoFollow,
  lstatNoThrow,
} from "./safe-fs";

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

/**
 * CRI-Discovery façade for dual-inventory identity labels (Model B home).
 * Does not merge Model A estate types — see docs/adr/0002-dual-inventory-sot.md.
 */
export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_B,
  INVENTORY_SOT_MODEL_B,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
} from "../shared/domain/assets/inventory-identity";

export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
} from "../shared/domain/assets/inventory-identity";

export { createModelAAssetRef, INVENTORY_MODEL_A, INVENTORY_SOT_MODEL_A } from "../shared/domain/assets/inventory-identity";

/** CRI-DISCOVERY-02 — reconcile-without-merge (ADR 0002 amendment). */
export {
  CRI_INVENTORY_RECONCILE_SCHEMA_VERSION,
  CRI_INVENTORY_RECONCILER_VERSION,
  reconcileDualInventories,
  assertReconcileHonesty,
} from "../shared/domain/assets/inventory-reconciliation";
export type {
  ModelAReconcileInput,
  ModelBReconcileInput,
  InventoryReconcileReport,
  CrossModelCorrespondence,
  InventoryPresenceRow,
} from "../shared/domain/assets/inventory-reconciliation";

/** CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — planning projection without merge. */
export {
  CRI_DISCOVERY_PLANNING_PROJECTION_SCHEMA_VERSION,
  CRI_DISCOVERY_PLANNING_PROJECTION_ID,
  projectDiscoveryInventoryForPlanning,
  assertPlanningProjectionHonesty,
  assertDiscoveryPlanTexts,
  noteClaimsDiscoveryPlanInvent,
} from "../shared/domain/assets/discovery-planning-projection";
export type {
  ModelBPlanningInput,
  DiscoveryPlanningProjectionResult,
  PlanningAssetCorrelation,
  PlanningUnresolvedAsset,
  DiscoveryPlanTextSurface,
} from "../shared/domain/assets/discovery-planning-projection";

/** CRI-DISCOVERY-RI-BINDING-01 — RI match projection without merge. */
export {
  CRI_DISCOVERY_RI_PROJECTION_SCHEMA_VERSION,
  RI_CATALOG_IDS,
  projectDiscoveryInventoryForRi,
  assertDiscoveryRiProjectionHonesty,
} from "../shared/domain/assets/discovery-ri-projection";
export type {
  ModelBRiInput,
  RiAssetMatchProjection,
  DiscoveryRiProjectionResult,
  RiProjectionUnresolved,
} from "../shared/domain/assets/discovery-ri-projection";

export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_A,
  INVENTORY_MODEL_B,
  INVENTORY_SOT_MODEL_A,
  INVENTORY_SOT_MODEL_B,
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
} from "./inventory-identity";

export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
} from "./inventory-identity";

export {
  CRI_INVENTORY_RECONCILE_SCHEMA_VERSION,
  CRI_INVENTORY_RECONCILER_VERSION,
  reconcileDualInventories,
  assertReconcileHonesty,
} from "./inventory-reconciliation";

export type {
  PeerPresence,
  CorrespondenceStrength,
  CorrespondenceConfirmation,
  ModelAReconcileInput,
  ModelBReconcileInput,
  CrossModelCorrespondence,
  InventoryPresenceRow,
  InventoryReconcileConflict,
  InventoryReconcileReport,
  ReconcileDualInventoriesOptions,
} from "./inventory-reconciliation";

export {
  CRI_DISCOVERY_PLANNING_PROJECTION_SCHEMA_VERSION,
  CRI_DISCOVERY_PLANNING_PROJECTION_ID,
  projectDiscoveryInventoryForPlanning,
  assertPlanningProjectionHonesty,
  assertDiscoveryPlanTexts,
  noteClaimsDiscoveryPlanInvent,
} from "./discovery-planning-projection";

export type {
  ModelBPlanningInput,
  PlanningProjectionConfidence,
  PlanningProjectionPurpose,
  PlanningProjectionAssetType,
  PlanningProjectedDependency,
  PlanningProjectedDiscoveryReport,
  PlanningAssetCorrelation,
  PlanningUnresolvedAsset,
  DiscoveryPlanningProjectionResult,
  ProjectDiscoveryInventoryForPlanningOptions,
  DiscoveryPlanTextSurface,
} from "./discovery-planning-projection";

export {
  CRI_DISCOVERY_RI_PROJECTION_SCHEMA_VERSION,
  CRI_DISCOVERY_RI_BINDING_ID,
  RI_CATALOG_IDS,
  projectDiscoveryInventoryForRi,
  assertDiscoveryRiProjectionHonesty,
} from "./discovery-ri-projection";

export type {
  ModelBRiInput,
  RiAssetMatchProjection,
  RiProjectionUnresolvedReason,
  RiProjectionUnresolved,
  DiscoveryRiProjectionResult,
  ProjectDiscoveryInventoryForRiOptions,
} from "./discovery-ri-projection";

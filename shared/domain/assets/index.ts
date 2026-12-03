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

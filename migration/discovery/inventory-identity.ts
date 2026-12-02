/**
 * CRI-PQM façade for dual-inventory identity labels (Model A home).
 * Does not merge Model B collector types — see docs/adr/0002-dual-inventory-sot.md.
 */
export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_A,
  INVENTORY_SOT_MODEL_A,
  createModelAAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
} from "../../shared/domain/assets/inventory-identity";

export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
} from "../../shared/domain/assets/inventory-identity";

export {
  createModelBAssetRef,
  INVENTORY_MODEL_B,
  INVENTORY_SOT_MODEL_B,
} from "../../shared/domain/assets/inventory-identity";

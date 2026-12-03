/**
 * Compatibility re-export (CRI-TRANSFORM-01-B39).
 *
 * SoT moved to `capabilities/discovery/inventory-custody.ts`. This path remains
 * for existing importers; do not add new logic here.
 */
export type { InventoryCustodyReceipt } from "../capabilities/discovery/inventory-custody";
export {
  INVENTORY_CUSTODY_KIND,
  setInventoryCustodyKeyForTests,
  resetInventoryCustodyKeyForTests,
  mintInventoryCustodyReceiptForArtifact,
  verifyInventoryCustodyReceipt,
  findCustodyReceiptForBinding,
  mintInventoryCustodyReceiptsForAssets,
} from "../capabilities/discovery/inventory-custody";

/**
 * Compatibility re-export (CRI-TRANSFORM-01-B42).
 *
 * SoT moved to `capabilities/discovery/cbom-bridge.ts`. This path remains for
 * existing importers; do not add new logic here. ADV-DISC-001/008 honesty
 * retained at SoT.
 */
export { discoveryInventoryToCbom } from "../capabilities/discovery/cbom-bridge";

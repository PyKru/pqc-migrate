/**
 * Compatibility re-export (CRI-TRANSFORM-01-B42 + CRI-COLLECT-05).
 *
 * SoT moved to `capabilities/discovery/cbom-bridge.ts` (+ aggregation helpers).
 * This path remains for existing importers; do not add new logic here.
 * ADV-DISC-001/008 honesty retained at SoT. CL-06 first-bridged-only closed.
 */
export { discoveryInventoryToCbom } from "../capabilities/discovery/cbom-bridge";
export {
  CBOM_AGGREGATION_CONTRACT_ID,
  CBOM_CONFIDENCE_POLICY,
  emitEvidenceProperties,
  emitRelatedAssetIdProperties,
  evidenceBackedDependsOn,
  evidenceSortKey,
  orderEvidenceRows,
  sortByBomRef,
} from "../capabilities/discovery/cbom-aggregation";
export type { OrderedEvidence } from "../capabilities/discovery/cbom-aggregation";
export {
  CBOM_FIELD_FIDELITY_CYCLE_ID,
  scoreDiscoveryCbomFieldFidelity,
} from "../capabilities/discovery/cbom-field-fidelity";
export type {
  CbomFieldFidelityAxis,
  CbomFieldFidelityFinding,
  CbomFieldFidelityReport,
} from "../capabilities/discovery/cbom-field-fidelity";

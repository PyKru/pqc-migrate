/**
 * Compatibility re-export (CRI-TRANSFORM-01-B41).
 *
 * SoT moved to `capabilities/discovery/types.ts`. This path remains for
 * existing importers; do not add new logic here. Model B only — no Model A merge.
 */
export {
  DISCOVERY_SCHEMA_VERSION,
  DISCOVERY_PACKAGE_VERSION,
} from "../capabilities/discovery/types";
export type {
  ObservationKind,
  SourceDetectionCategory,
  CryptographicRole,
  AssetType,
  AlgorithmFamily,
  QuantumClassification,
  CollectionStatus,
  CollectionSourceKind,
  CollectorExecutionState,
  DiscoveryEvidence,
  CryptographicAsset,
  CollectorFailure,
  DiscoveryObservation,
  DiscoveryRunResult,
  DiscoveryScope,
} from "../capabilities/discovery/types";

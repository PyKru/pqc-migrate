/**
 * Compatibility re-export (CRI-TRANSFORM-01-B44).
 *
 * SoT moved to `capabilities/pqc_migration/destination-profile.ts`. This path
 * remains for existing importers; do not add new logic here. Planning
 * destination profile only — hybrid transition-only; never auto-replace certs.
 */
export {
  PURE_PQ_DESTINATION,
  PURE_PQ_CUTOVER_WAVES,
  listClassicalDependencies,
  recommendedBridgePhase,
  purePqEndStateSummary,
} from "../../capabilities/pqc_migration/destination-profile";
export type {
  HybridRole,
  SlhDsaRole,
  PurePqDestinationProfile,
  CutoverWaveId,
  CutoverWave,
  ClassicalDependencySummary,
} from "../../capabilities/pqc_migration/destination-profile";

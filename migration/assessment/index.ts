/**
 * Compatibility re-export (CRI-TRANSFORM-01-B43).
 *
 * SoT moved to `capabilities/pqc_migration/assessment.ts`. This path remains
 * for existing importers; do not add new logic here. Assessment ≠ execution ≠
 * production cutover.
 */
export {
  DEFAULT_WEIGHTS,
  RISK_POSTURES,
  RISK_POSTURE_BANNERS,
  parseRiskPosture,
  categorizeRisk,
  loadRiskWeights,
  isLongLivedRsaWrap,
  isClassicalOnlyTls,
  isRsaSignatureAuth,
  rsaUrgencyBoost,
  assessDiscovery,
} from "../../capabilities/pqc_migration/assessment";
export type {
  RiskWeights,
  RiskPosture,
  RiskCategory,
  AssetRisk,
  RsaUrgencyInventory,
  RsaUrgencyTopAsset,
  RsaUrgencyBriefing,
  AssessmentReport,
  AssessOptions,
} from "../../capabilities/pqc_migration/assessment";

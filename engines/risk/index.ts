/** Risk Assessment Engine facade. */
export {
  assessDiscovery,
  loadRiskWeights,
  DEFAULT_WEIGHTS,
  categorizeRisk,
  parseRiskPosture,
  RISK_POSTURES,
  RISK_POSTURE_BANNERS,
  rsaUrgencyBoost,
  isLongLivedRsaWrap,
  isClassicalOnlyTls,
  isRsaSignatureAuth,
} from "../../migration/assessment";
export type {
  AssessmentReport,
  AssetRisk,
  RiskWeights,
  RiskCategory,
  RiskPosture,
  AssessOptions,
  RsaUrgencyBriefing,
  RsaUrgencyInventory,
  RsaUrgencyTopAsset,
} from "../../migration/assessment";
export {
  assessMaturity,
  MATURITY_LABELS,
} from "./maturity";
export type {
  MaturityAssessment,
  MaturityInput,
  MaturityLevel,
} from "./maturity";

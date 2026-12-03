/**
 * Compatibility re-export (CRI-TRANSFORM-01-B68).
 *
 * SoT moved to `capabilities/resilience_posture/risk-engine.ts`. This path
 * remains for existing importers; do not add new logic here. Risk Assessment
 * Engine façade only — not certification, not production cutover, not hold
 * reopen.
 */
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
  assessMaturity,
  MATURITY_LABELS,
} from "../../capabilities/resilience_posture/risk-engine";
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
  MaturityAssessment,
  MaturityInput,
  MaturityLevel,
} from "../../capabilities/resilience_posture/risk-engine";

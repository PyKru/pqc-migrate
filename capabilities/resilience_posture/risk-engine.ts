/**
 * CRI-Resilience Risk Assessment Engine façade — SoT after
 * CRI-TRANSFORM-01-B68 leaf extract (TX-P7-RES second reversible leaf).
 *
 * Extracted from `engines/risk/index.ts` (compatibility re-export retained at
 * old path). Curated estate risk-assessment + maturity surface only — does
 * not claim NIST / product certification, reopen holds, or authorize
 * production cutover. Assessment symbols remain PQM SoT via
 * `migration/assessment` compat; maturity is the B67 local leaf.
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

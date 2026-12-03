/**
 * Resilience / posture capability façade (CRI-TRANSFORM-01-B16 / TX-P7-RES
 * + B67 maturity leaf).
 *
 * Curated re-exports from existing assess/posture SoT + extracted leaves.
 * Not a star-export of engines/ or migration/. Maturity levels are proposed
 * readiness bands — never equate with guaranteed quantum security or
 * certification.
 */

export {
  CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE,
  CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE,
  CRI_RESILIENCE_POSTURE_CAPABILITY_ID,
  CRI_RESILIENCE_POSTURE_EXTRACTION,
  CRI_RESILIENCE_LEAF_EXTRACT_MATURITY,
  resiliencePostureImpliesCertification,
  resiliencePostureImpliesProductionCutover,
  resiliencePostureImpliesHoldReopen,
} from "./boundary";
export type {
  CriResiliencePostureExtractionStatus,
  CriResilienceLeafExtractMaturityStatus,
} from "./boundary";

/** Shared operator risk-posture labels (B08 SoT). */
export {
  CRI_RISK_POSTURE_SCHEMA_VERSION,
  RISK_POSTURE_LEVELS,
  isRiskPostureLevel,
  createRiskPostureRef,
  compareRiskPosture,
  mapLegacyPolicyRiskPosture,
  riskPostureImpliesHoldReopen,
  riskPostureImpliesProductionCutover,
} from "../../shared/domain/policy/risk-posture";
export type {
  RiskPostureLevel,
  RiskPostureRef,
} from "../../shared/domain/policy/risk-posture";

/** Estate assessment + legacy posture parse (migration assessment SoT). */
export {
  DEFAULT_WEIGHTS,
  RISK_POSTURES,
  parseRiskPosture,
  assessDiscovery,
  categorizeRisk,
} from "../../migration/assessment";
export type {
  RiskPosture,
  RiskWeights,
  AssessmentReport,
  RiskCategory,
} from "../../migration/assessment";

/** B67 leaf extract — readiness maturity model (not NIST certification). */
export {
  assessMaturity,
  MATURITY_LABELS,
} from "./maturity";
export type {
  MaturityAssessment,
  MaturityInput,
  MaturityLevel,
} from "./maturity";

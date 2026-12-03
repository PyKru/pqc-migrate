/**
 * Resilience / posture capability façade (CRI-TRANSFORM-01-B16 / TX-P7-RES
 * + B67–B68 leaves).
 *
 * Curated re-exports from existing assess/posture SoT + extracted leaves.
 * Not a star-export of engines/ or migration/. Maturity levels are proposed
 * readiness bands — never equate with guaranteed quantum security or
 * certification.
 */

export {
  CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE,
  CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE,
  CRI_TRANSFORM_RESILIENCE_LEAF_RISK_ENGINE_SLICE,
  CRI_RESILIENCE_POSTURE_CAPABILITY_ID,
  CRI_RESILIENCE_POSTURE_EXTRACTION,
  CRI_RESILIENCE_LEAF_EXTRACT_MATURITY,
  CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE,
  resiliencePostureImpliesCertification,
  resiliencePostureImpliesProductionCutover,
  resiliencePostureImpliesHoldReopen,
} from "./boundary";
export type {
  CriResiliencePostureExtractionStatus,
  CriResilienceLeafExtractMaturityStatus,
  CriResilienceLeafExtractRiskEngineStatus,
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

/**
 * B68 leaf extract — Risk Assessment Engine façade (estate assessment surface
 * over PQM assessment SoT + B67 maturity). Not certification / cutover.
 */
export {
  DEFAULT_WEIGHTS,
  RISK_POSTURES,
  parseRiskPosture,
  assessDiscovery,
  categorizeRisk,
  assessMaturity,
  MATURITY_LABELS,
} from "./risk-engine";
export type {
  RiskPosture,
  RiskWeights,
  AssessmentReport,
  RiskCategory,
  MaturityAssessment,
  MaturityInput,
  MaturityLevel,
} from "./risk-engine";

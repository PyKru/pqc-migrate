/**
 * Resilience / posture capability façade (CRI-TRANSFORM-01-B16 / TX-P7-RES).
 *
 * Curated re-exports from existing assess/posture SoT. Not a star-export of
 * engines/ or migration/. Maturity levels are proposed readiness bands — never
 * equate with guaranteed quantum security or certification.
 */

export {
  CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE,
  CRI_RESILIENCE_POSTURE_CAPABILITY_ID,
  CRI_RESILIENCE_POSTURE_EXTRACTION,
  resiliencePostureImpliesCertification,
  resiliencePostureImpliesProductionCutover,
  resiliencePostureImpliesHoldReopen,
} from "./boundary";
export type { CriResiliencePostureExtractionStatus } from "./boundary";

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

/** Readiness maturity model (engines/risk SoT) — not NIST certification. */
export {
  assessMaturity,
  MATURITY_LABELS,
} from "../../engines/risk/maturity";
export type {
  MaturityAssessment,
  MaturityInput,
  MaturityLevel,
} from "../../engines/risk/maturity";

/**
 * Platform façade for shared risk-posture labels (CRI-TRANSFORM-01-B08).
 * SoT: `shared/domain/policy/risk-posture.ts`.
 * Full posture-aware negotiation remains in `./index.ts`.
 */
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

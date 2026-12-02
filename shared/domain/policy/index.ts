export {
  CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION,
  createAuthorizationDecision,
  requireExplicitAuthorization,
  toLegacyAuthorizationGate,
  authorizationImpliesProductionCutover,
} from "./authorization";

export type { AuthorizationDecision, AuthorizationScope } from "./authorization";

export {
  CRI_RISK_POSTURE_SCHEMA_VERSION,
  RISK_POSTURE_LEVELS,
  isRiskPostureLevel,
  createRiskPostureRef,
  compareRiskPosture,
  mapLegacyPolicyRiskPosture,
  riskPostureImpliesHoldReopen,
  riskPostureImpliesProductionCutover,
} from "./risk-posture";

export type { RiskPostureLevel, RiskPostureRef } from "./risk-posture";

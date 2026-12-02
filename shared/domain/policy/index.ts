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

export {
  CRI_MIGRATION_PHASE_SCHEMA_VERSION,
  MIGRATION_PHASE_LEVELS,
  isMigrationPhaseLevel,
  createMigrationPhaseRef,
  compareMigrationPhase,
  mapLegacyMigrationPhase,
  migrationPhaseImpliesProductionCutover,
  migrationPhaseImpliesAutomaticKeyRotation,
} from "./migration-phase";

export type { MigrationPhaseLevel, MigrationPhaseRef } from "./migration-phase";

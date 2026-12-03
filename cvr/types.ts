/**
 * Compatibility re-export (CRI-TRANSFORM-01-B58).
 *
 * SoT moved to `capabilities/assurance/types.ts`. This path remains for
 * existing importers; do not add new logic here. Type shapes + schema
 * version constants only — does not weaken evidence isolation / identity /
 * auth or rewrite verdicts.
 */
export {
  CVR_DOMAIN_SCHEMA_VERSION,
  CVR_DOMAIN_PACKAGE_VERSION,
} from "../capabilities/assurance/types";
export type {
  CvrCaseState,
  CvrExposureState,
  AuthenticityAssessment,
  ClaimExtractionOrigin,
  ClaimOutcomeCategory,
  TechnicalScopeConfidence,
  NormalizedPrimitiveCategory,
  ExpertReviewState,
  ResearchSourceCategory,
  ScientificValidityDimension,
  ScopeRelationship,
  CorrectionStatus,
  ApprovalStatus,
  ValidationOutcome,
  ResidualExposureDisposition,
  CvrId,
  VulnerabilityDisclosure,
  CryptographicClaim,
  ResearchAssessment,
  CryptographicScope,
  ExposureAssessment,
  RiskAssessment,
  MigrationRecommendation,
  PlanApprovalBinding,
  ResponsePlan,
  ResponseOperation,
  ValidationResult,
  ResidualRiskAcceptance,
  DecisionHistoryEntry,
  VulnerabilityResponseCase,
  CvrCaseAggregate,
} from "../capabilities/assurance/types";

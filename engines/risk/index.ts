/** Risk Assessment Engine facade. */
export {
  assessDiscovery,
  loadRiskWeights,
  DEFAULT_WEIGHTS,
  categorizeRisk,
} from "../../migration/assessment";
export type {
  AssessmentReport,
  AssetRisk,
  RiskWeights,
  RiskCategory,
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

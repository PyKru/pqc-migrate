/**
 * Compatibility re-export (CRI-TRANSFORM-01-B67).
 *
 * SoT moved to `capabilities/resilience_posture/maturity.ts`. This path remains
 * for existing importers; do not add new logic here. Proposed readiness
 * maturity bands only — never equate with quantum security or certification.
 * Does not reopen holds or authorize production cutover.
 */
export type {
  MaturityLevel,
  MaturityAssessment,
  MaturityInput,
} from "../../capabilities/resilience_posture/maturity";
export {
  MATURITY_LABELS,
  assessMaturity,
} from "../../capabilities/resilience_posture/maturity";

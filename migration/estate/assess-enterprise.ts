/**
 * Compatibility re-export (CRI-TRANSFORM-01-B77).
 *
 * SoT moved to `capabilities/pqc_migration/estate.ts`. This path remains for
 * existing importers; do not add new logic here. Lab/representative estate
 * coherence assessment ≠ production cutover; does not authorize production
 * migrate / key rotation or invent ACCEPTED_RISK owners.
 */
export {
  assessEnterpriseEstate,
} from "../../capabilities/pqc_migration/estate";
export type {
  EnterpriseEstateAssessment,
  EnterpriseEstateAssessOptions,
} from "../../capabilities/pqc_migration/estate";

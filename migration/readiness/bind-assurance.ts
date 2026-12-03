/**
 * Compatibility re-export (CRI-TRANSFORM-01-B78).
 *
 * SoT moved to `capabilities/pqc_migration/bind-assurance.ts`. This path remains
 * for existing importers; do not add new logic here. Local-first single-operation
 * demo bind ≠ production readiness / fleet orchestration / cutover; does not
 * authorize production migrate / key rotation or invent ACCEPTED_RISK owners.
 */
export {
  bindReadinessToAssurance,
} from "../../capabilities/pqc_migration/bind-assurance";
export type {
  ReadinessAssuranceBindOptions,
  ReadinessAssuranceBindResult,
} from "../../capabilities/pqc_migration/bind-assurance";

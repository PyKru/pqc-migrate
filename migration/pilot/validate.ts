/**
 * Compatibility re-export (CRI-TRANSFORM-01-B75).
 *
 * SoT moved to `capabilities/pqc_migration/pilot.ts`. This path remains for
 * existing importers; do not add new logic here. Lab/pilot estate validation ≠
 * production cutover; does not authorize production migrate / key rotation.
 */
export {
  runPilotValidation,
} from "../../capabilities/pqc_migration/pilot";
export type {
  PilotValidationResult,
} from "../../capabilities/pqc_migration/pilot";

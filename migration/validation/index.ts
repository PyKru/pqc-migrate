/**
 * Compatibility re-export (CRI-TRANSFORM-01-B50).
 *
 * SoT moved to `capabilities/pqc_migration/validation.ts`. This path remains
 * for existing importers; do not add new logic here. Round-trip proof ≠
 * production cutover / migrate authorization.
 */
export { roundTripProof } from "../../capabilities/pqc_migration/validation";

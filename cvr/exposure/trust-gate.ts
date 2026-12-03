/**
 * Compatibility re-export (CRI-TRANSFORM-01-B73).
 *
 * SoT moved to `capabilities/assurance/exposure/trust-gate.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export {
  decideExposureAuthority,
  assertOrgAuthoritativeConfirmedAllowed,
} from "../../capabilities/assurance/exposure/trust-gate";
export type { ExposureAuthorityDecision } from "../../capabilities/assurance/exposure/trust-gate";

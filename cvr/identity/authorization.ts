/**
 * Compatibility re-export (CRI-TRANSFORM-01-B72).
 *
 * SoT moved to `capabilities/assurance/identity/authorization.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export {
  AUTHORIZATION_POLICY_VERSION,
  ReviewerAuthorizationService,
} from "../../capabilities/assurance/identity/authorization";
export type { CaseAuthorization } from "../../capabilities/assurance/identity/authorization";

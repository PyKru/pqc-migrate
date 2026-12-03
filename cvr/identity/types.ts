/**
 * Compatibility re-export (CRI-TRANSFORM-01-B72).
 *
 * SoT moved to `capabilities/assurance/identity/types.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export type {
  AttestationVerificationResult,
  AuthenticationAssuranceState,
  OidcConfig,
  ReviewSubject,
  ReviewerQualification,
  ReviewerRole,
  ReviewerSession,
  SignedReviewAttestation,
  SigningKeyRecord,
  StableIdentity,
  WebAuthnCredentialRecord,
} from "../../capabilities/assurance/identity/types";
export { identityKey } from "../../capabilities/assurance/identity/types";

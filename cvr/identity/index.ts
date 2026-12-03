/**
 * Compatibility re-export barrel (CRI-TRANSFORM-01-B72).
 *
 * SoT moved to `capabilities/assurance/identity/`. This path remains for
 * existing importers; do not add new logic here. Directory extract of the
 * reviewer identity package only — not a mass move; does not weaken evidence
 * isolation / identity / auth, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD,
 * or invent ACCEPTED_RISK owners.
 */
export {
  AUTHORIZATION_POLICY_VERSION,
  ReviewerAuthorizationService,
  ReviewAttestationService,
  buildReviewSubject,
  subjectDigest,
  reviewerIdentityFromAttestation,
  completeAuthenticatedExpertReview,
  ReviewSigningKeyStore,
  OidcRelyingParty,
  createPkcePair,
  identityKey,
  WebAuthnService,
  randomCredentialId,
} from "../../capabilities/assurance/identity";
export type {
  CompleteAuthenticatedExpertReviewInput,
  AuthenticatedReviewResult,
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
  CaseAuthorization,
} from "../../capabilities/assurance/identity";

/**
 * Compatibility re-export (CRI-TRANSFORM-01-B72).
 *
 * SoT moved to `capabilities/assurance/identity/attestation.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export {
  ReviewAttestationService,
  buildReviewSubject,
  subjectDigest,
  reviewerIdentityFromAttestation,
} from "../../capabilities/assurance/identity/attestation";

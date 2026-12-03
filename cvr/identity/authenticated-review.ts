/**
 * Compatibility re-export (CRI-TRANSFORM-01-B72).
 *
 * SoT moved to `capabilities/assurance/identity/authenticated-review.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export { completeAuthenticatedExpertReview } from "../../capabilities/assurance/identity/authenticated-review";
export type {
  CompleteAuthenticatedExpertReviewInput,
  AuthenticatedReviewResult,
} from "../../capabilities/assurance/identity/authenticated-review";

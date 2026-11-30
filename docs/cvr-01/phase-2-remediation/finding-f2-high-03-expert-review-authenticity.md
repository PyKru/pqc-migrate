# F2-HIGH-03 — Expert Review Authenticity

**Status (implementation):** remediated — awaiting independent reverification

## Fix

- `assessClaim` refuses CREATE with COMPLETED/IN_PROGRESS.
- `updateResearchAssessmentExpertReview` refuses COMPLETED.
- `completeExpertReview` / `completeResearchAssessmentExpertReview` require decision, rationale, and `local-unauthenticated-attestation` with explicit acknowledgment.
- Review record bound into assessment notes + history; `isExpertReviewCurrent` rejects COMPLETED without record or after retraction.

## Limitation

No production IdP — reviewer identity is attributable attestation only, not cryptographically authenticated. Documented; authenticated actorSource refused.

## Tests

M4 + High remediation F3; probe P-R4-01.

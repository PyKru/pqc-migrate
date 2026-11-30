# Review Methodology

1. Establish baseline and COI disclosure.
2. Source-trace integrity-gate, assess/completeExpertReview, scope EXACT gates, enrichDisclosure propagation.
3. Execute review-only harness `scripts/cvr-phase2-remediation-independent-review-probes.ts` (F1-R*, F2-R*, F3-R*, F4-R*, X1–X8).
4. Re-run Phase 1/2 CVR suites and historical assurance tracks.
5. Classify residuals without modifying production code.
6. Publish immutable pack under this directory.

No production source was modified for this review.

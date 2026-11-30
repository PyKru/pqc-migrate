# Independent Reverification Assignment

Reviewer must:

1. Check out pre-remediation `10017a9` and reproduce F1–F4 via probes.
2. Check out remediation tip and re-run probes + `tests/unit/cvr/phase2-high-remediation.test.ts`.
3. Inspect `integrity-gate.ts`, `assess.ts` (`completeExpertReview`), `scope.ts` EXACT gates, `service.enrichDisclosure` propagation.
4. Attempt X1–X8 bypasses including direct store COMPLETED forgery.
5. Publish separate immutable review pack with one of:
   - `PHASE_2_REMEDIATION_INDEPENDENTLY_VERIFIED`
   - `PHASE_2_REMEDIATION_VERIFIED_WITH_LIMITATIONS`
   - `PHASE_2_REMEDIATION_FINDINGS_OPEN`
   - `PHASE_2_REMEDIATION_VERIFICATION_BLOCKED`
   - `PHASE_2_REMEDIATION_REVIEW_INCOMPLETE`

Do not trust this implementation summary alone.

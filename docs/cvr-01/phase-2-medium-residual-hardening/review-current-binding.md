# Review-Current Binding (M2)

`isExpertReviewCurrent` / `evaluateExpertReviewCurrency` require:

1. `expertReviewState === COMPLETED`
2. Parseable `expertReviewRecord` with decision + rationale
3. `actorSource === local-unauthenticated-attestation` (forged AUTHENTICATED_* → INVALID)
4. Claim version match (record + assessment vs live claim)
5. Disclosure not retracted/corrected/superseded
6. Live artifact integrity INTACT and digest matches `record.artifactDigest`

Currency values: `NOT_COMPLETED` | `COMPLETED_CURRENT` | `STALE` | `INVALID` | `UNKNOWN`.

Store invariant: `COMPLETED` without `expertReviewRecord:` is rejected on `store.save`.

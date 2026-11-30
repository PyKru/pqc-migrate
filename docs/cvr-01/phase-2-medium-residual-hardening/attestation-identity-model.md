# Attestation Identity Model (M4)

| State | Meaning |
|---|---|
| UNATTRIBUTED | Event without actor |
| CLAIMED_UNAUTHENTICATED | Caller-supplied actorId; not authenticated |
| AUTHENTICATED_SERVICE | Not available in Phase 2 |
| AUTHENTICATED_HUMAN | Not available in Phase 2 |

`completeExpertReview` always records `identityAssurance: CLAIMED_UNAUTHENTICATED`, `authenticationMechanism: none`, `thirdPartyAttestation: false`.

`describeExpertReviewAttestation` never upgrades claimed → authenticated. No IdP invented.

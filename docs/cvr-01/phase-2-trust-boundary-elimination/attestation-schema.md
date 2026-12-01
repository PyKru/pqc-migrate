# Attestation Schema

## Canonical review subject

Deterministic JSON via `canonicalJson` / `digestCanonical` (`cvr/ids.ts`):

- caseId, reviewId
- evidenceObjectIds, evidenceDigests
- sourceProvenanceIds
- claimId, claimVersion
- assessmentId, assessmentVersion
- correctionStatus, policyVersion
- schemaVersion / reviewSchemaVersion = 1

`subjectDigest = SHA-256(canonicalJson(subject))`.

## Signed attestation

Ed25519 signature over:

```text
CVR-01-REVIEW-ATTESTATION-V1\n + canonicalJson(attestationWithoutSignature)
```

Payload includes case/review IDs, subject digest + artifact digests + versions, reviewer issuer/subject, `OIDC+WebAuthn`, authz policy version, role, decision, decisionReasonDigest, timestamps, schema version, keyId.

## Verification results

| Result | Meaning |
|---|---|
| VALID_CURRENT | Signature OK; key current; subject matches |
| VALID_AT_SIGNING_TIME | Signature OK; key since revoked (historical) |
| STALE_SUBJECT | Live claim/assessment version diverged |
| REVOKED_SIGNING_KEY | Key revoked under current-key policy |
| REVOKED_IDENTITY | Identity/attestation revoked |
| INVALID_SIGNATURE | Bad/tampered/unsupported alg |
| UNKNOWN_KEY | keyId unknown |
| INVALID_SUBJECT_BINDING | Cross-case/review/subject replay |

## Legacy compatibility

`CLAIMED_UNAUTHENTICATED` / `local-unauthenticated-attestation` records remain identifiable. Not auto-upgraded. Authenticated path requires `oidc-webauthn-attestation` + `signedAttestation` + matching `subjectDigest`.

## Lifecycle

```text
UNAUTHENTICATED → OIDC_AUTHENTICATED → WEBAUTHN_VERIFIED
  → REVIEWER_AUTHORIZED → REVIEW_SUBJECT_FROZEN
  → REVIEW_DECISION_SUBMITTED → ATTESTATION_SIGNED
  → ATTESTATION_VERIFIED → COMPLETED_CURRENT
```

Material evidence/claim/assessment/correction changes → review not current (`STALE`).
Valid signature ≠ current review. Valid identity ≠ authorized decision. Valid review ≠ scientific truth.

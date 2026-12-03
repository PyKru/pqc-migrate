/**
 * Cryptographically signed review attestations bound to immutable evidence subjects.
 
 *
 * SoT after CRI-TRANSFORM-01-B72 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/identity/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
*/
import { canonicalJson, digestCanonical } from "../ids";
import type { ReviewSigningKeyStore } from "./keys";
import type {
  AttestationVerificationResult,
  ReviewSubject,
  ReviewerRole,
  ReviewerSession,
  SignedReviewAttestation,
  StableIdentity,
} from "./types";
import { identityKey } from "./types";

const DOMAIN = "CVR-01-REVIEW-ATTESTATION-V1";

export function buildReviewSubject(input: ReviewSubject): ReviewSubject {
  if (input.schemaVersion !== 1 || input.reviewSchemaVersion !== 1) {
    throw Object.assign(new Error("unsupported review subject schema"), {
      code: "MALFORMED_SUBJECT",
    });
  }
  // Reject ambiguous empty bindings
  if (!input.caseId || !input.reviewId || !input.claimId || !input.assessmentId) {
    throw Object.assign(new Error("incomplete review subject"), {
      code: "MALFORMED_SUBJECT",
    });
  }
  if (!input.evidenceDigests.length) {
    throw Object.assign(new Error("review subject requires evidence digests"), {
      code: "MALFORMED_SUBJECT",
    });
  }
  return input;
}

export function subjectDigest(subject: ReviewSubject): string {
  return digestCanonical(buildReviewSubject(subject));
}

function attestationPayloadForSigning(
  att: Omit<SignedReviewAttestation, "signature">,
): string {
  return `${DOMAIN}\n${canonicalJson(att)}`;
}

export class ReviewAttestationService {
  private revokedAttestations = new Set<string>();
  private attestations = new Map<string, SignedReviewAttestation>();

  constructor(private readonly keyStore: ReviewSigningKeyStore) {}

  sign(input: {
    caseId: string;
    reviewId: string;
    subject: ReviewSubject;
    session: ReviewerSession;
    role: ReviewerRole;
    authorizationPolicyVersion: number;
    decision: SignedReviewAttestation["decision"];
    decisionReason: string;
  }): SignedReviewAttestation {
    if (input.session.assurance !== "WEBAUTHN_VERIFIED") {
      throw Object.assign(new Error("attestation requires WEBAUTHN_VERIFIED"), {
        code: "INSUFFICIENT_ASSURANCE",
      });
    }
    if (input.subject.caseId !== input.caseId) {
      throw Object.assign(new Error("subject case mismatch"), {
        code: "INVALID_SUBJECT_BINDING",
      });
    }
    const subDigest = subjectDigest(input.subject);
    const keyId = this.keyStore.getActiveKeyId();
    const unsigned: Omit<SignedReviewAttestation, "signature"> = {
      schemaVersion: 1,
      attestationId: `attestation-${digestCanonical({
        caseId: input.caseId,
        reviewId: input.reviewId,
        subDigest,
        at: Date.now(),
      }).slice(0, 24)}`,
      caseId: input.caseId,
      reviewId: input.reviewId,
      subject: {
        digestAlgorithm: "SHA-256",
        subjectDigest: subDigest,
        artifactDigests: [...input.subject.evidenceDigests],
        claimVersion: input.subject.claimVersion,
        assessmentVersion: input.subject.assessmentVersion,
      },
      reviewer: {
        issuer: input.session.identity.issuer,
        subject: input.session.identity.subject,
        authenticationMethod: "OIDC+WebAuthn",
        authenticatedAt:
          input.session.webauthnVerifiedAt ?? input.session.oidcAuthenticatedAt,
        authorizationPolicyVersion: input.authorizationPolicyVersion,
        reviewerRole: input.role,
      },
      decision: input.decision,
      decisionReasonDigest: digestCanonical(input.decisionReason),
      createdAt: new Date().toISOString(),
      expiresAt: null,
    };
    const message = Buffer.from(attestationPayloadForSigning(unsigned), "utf8");
    const value = this.keyStore.sign(keyId, message);
    const signed: SignedReviewAttestation = {
      ...unsigned,
      signature: { algorithm: "Ed25519", keyId, value },
    };
    this.attestations.set(signed.attestationId, signed);
    return signed;
  }

  revokeAttestation(attestationId: string): void {
    this.revokedAttestations.add(attestationId);
  }

  verify(
    attestation: SignedReviewAttestation,
    opts: {
      expectedSubject?: ReviewSubject;
      expectedCaseId?: string;
      expectedReviewId?: string;
      liveClaimVersion?: number;
      liveAssessmentVersion?: number;
      identityDisabled?: boolean;
      requireCurrentKeys?: boolean;
    } = {},
  ): { result: AttestationVerificationResult; detail: string } {
    if (attestation.signature.algorithm !== "Ed25519") {
      return {
        result: "INVALID_SIGNATURE",
        detail: "unsupported algorithm",
      };
    }
    try {
      this.keyStore.getPublicKey(attestation.signature.keyId);
    } catch {
      return { result: "UNKNOWN_KEY", detail: "signing key unknown" };
    }

    const { signature, ...unsigned } = attestation;
    const message = Buffer.from(
      attestationPayloadForSigning(unsigned),
      "utf8",
    );
    const sigOk = this.keyStore.verify(
      signature.keyId,
      message,
      signature.value,
    );
    if (!sigOk) {
      return { result: "INVALID_SIGNATURE", detail: "signature mismatch" };
    }

    if (this.revokedAttestations.has(attestation.attestationId)) {
      return {
        result: "REVOKED_IDENTITY",
        detail: "attestation revoked",
      };
    }

    const keyRevoked = this.keyStore.isRevoked(signature.keyId);
    if (keyRevoked && opts.requireCurrentKeys !== false) {
      // Historical: signature may still verify mathematically
      if (opts.requireCurrentKeys === true || opts.requireCurrentKeys == null) {
        // Default: distinguish historical vs current
        return {
          result: "REVOKED_SIGNING_KEY",
          detail: "signing key revoked — not VALID_CURRENT",
        };
      }
    }

    if (opts.identityDisabled) {
      return {
        result: "REVOKED_IDENTITY",
        detail: "reviewer identity disabled",
      };
    }

    if (
      opts.expectedCaseId != null &&
      opts.expectedCaseId !== attestation.caseId
    ) {
      return {
        result: "INVALID_SUBJECT_BINDING",
        detail: "cross-case replay",
      };
    }
    if (
      opts.expectedReviewId != null &&
      opts.expectedReviewId !== attestation.reviewId
    ) {
      return {
        result: "INVALID_SUBJECT_BINDING",
        detail: "cross-review replay",
      };
    }

    if (opts.expectedSubject) {
      const expected = subjectDigest(opts.expectedSubject);
      if (expected !== attestation.subject.subjectDigest) {
        return {
          result: "INVALID_SUBJECT_BINDING",
          detail: "subject digest mismatch",
        };
      }
    }

    if (
      opts.liveClaimVersion != null &&
      opts.liveClaimVersion !== attestation.subject.claimVersion
    ) {
      return {
        result: "STALE_SUBJECT",
        detail: `claimVersion live=${opts.liveClaimVersion} attested=${attestation.subject.claimVersion}`,
      };
    }
    if (
      opts.liveAssessmentVersion != null &&
      opts.liveAssessmentVersion !== attestation.subject.assessmentVersion
    ) {
      return {
        result: "STALE_SUBJECT",
        detail: `assessmentVersion live=${opts.liveAssessmentVersion} attested=${attestation.subject.assessmentVersion}`,
      };
    }

    if (keyRevoked) {
      return {
        result: "VALID_AT_SIGNING_TIME",
        detail: "signature valid historically; key now revoked",
      };
    }

    return { result: "VALID_CURRENT", detail: "attestation current" };
  }

  /**
   * Attempt to replay attestation against a different subject — must fail.
   */
  assertNotReplayable(
    attestation: SignedReviewAttestation,
    otherSubject: ReviewSubject,
  ): boolean {
    const r = this.verify(attestation, { expectedSubject: otherSubject });
    return r.result === "INVALID_SUBJECT_BINDING";
  }
}

export function reviewerIdentityFromAttestation(
  att: SignedReviewAttestation,
): StableIdentity {
  return { issuer: att.reviewer.issuer, subject: att.reviewer.subject };
}

export { identityKey };

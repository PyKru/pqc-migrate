/**
 * Authenticated expert-review completion — OIDC+WebAuthn+authz+signed attestation.
 * Legacy CLAIMED_UNAUTHENTICATED path remains via completeExpertReview.
 
 *
 * SoT after CRI-TRANSFORM-01-B72 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/identity/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
*/
import { CvrDomainError } from "../errors";
import type { CvrCaseService } from "../service";
import type { CvrId, ResearchAssessment } from "../types";
import {
  assertClaimArtifactIntact,
} from "../../../cvr/research/integrity-gate";
import type { ReviewerAuthorizationService } from "./authorization";
import type { ReviewAttestationService } from "./attestation";
import { buildReviewSubject, subjectDigest } from "./attestation";
import type {
  ReviewerSession,
  SignedReviewAttestation,
  ReviewSubject,
} from "./types";

export interface CompleteAuthenticatedExpertReviewInput {
  assessmentId: CvrId;
  decision: "APPROVED" | "REJECTED" | "NEEDS_REVISION";
  rationale: string;
  session: ReviewerSession;
  reviewId?: string;
  policyVersion?: string;
}

export interface AuthenticatedReviewResult {
  assessment: ResearchAssessment;
  attestation: SignedReviewAttestation;
  subject: ReviewSubject;
  subjectDigest: string;
}

/**
 * Complete expert review with cryptographically verifiable attestation.
 * Requires WEBAUTHN_VERIFIED session + case authorization + non-stale subject.
 */
export function completeAuthenticatedExpertReview(
  service: CvrCaseService,
  caseId: CvrId,
  input: CompleteAuthenticatedExpertReviewInput,
  deps: {
    authorization: ReviewerAuthorizationService;
    attestations: ReviewAttestationService;
  },
): AuthenticatedReviewResult {
  const agg = service.getCase(caseId);
  const a = agg.researchAssessments[input.assessmentId];
  if (!a || a.caseId !== caseId) {
    throw new CvrDomainError(
      "ENTITY_NOT_FOUND",
      `assessment not in case: ${input.assessmentId}`,
    );
  }
  if (a.stale) {
    throw new CvrDomainError(
      "STALE_ASSESSMENT",
      "cannot complete expert review on stale assessment",
    );
  }
  if (a.expertReviewState === "NOT_REQUIRED") {
    throw new CvrDomainError(
      "INVALID_ARGUMENT",
      "cannot complete expert review that was NOT_REQUIRED",
    );
  }
  if (!input.rationale.trim()) {
    throw new CvrDomainError(
      "INVALID_ARGUMENT",
      "expert review requires non-empty rationale",
    );
  }

  const authz = deps.authorization.authorizeReviewApproval({
    session: input.session,
    caseId,
  });

  const claim = agg.claims[a.claimId];
  if (!claim) {
    throw new CvrDomainError("MISSING_RELATIONSHIP", "assessment claim missing");
  }
  const disclosure = agg.disclosures[claim.disclosureId];
  if (!disclosure) {
    throw new CvrDomainError(
      "MISSING_RELATIONSHIP",
      "assessment disclosure missing",
    );
  }
  if (
    disclosure.correctionStatus === "retracted" ||
    disclosure.correctionStatus === "corrected" ||
    disclosure.correctionStatus === "superseded"
  ) {
    throw new CvrDomainError(
      "STALE_ASSESSMENT",
      `cannot complete review: disclosure ${disclosure.correctionStatus}`,
    );
  }

  if (disclosure.retrievalStatus !== "unavailable") {
    assertClaimArtifactIntact(
      service,
      service.store,
      caseId,
      a.claimId,
      "authenticated-expert-review-completion",
    );
  }

  if (
    a.claimVersion != null &&
    claim.claimVersion != null &&
    a.claimVersion !== claim.claimVersion
  ) {
    throw new CvrDomainError(
      "STALE_ASSESSMENT",
      "assessment claimVersion no longer matches live claim — reassess before review",
    );
  }

  const boundDigest = disclosure.contentDigest || "";
  const digestNote = a.notes.find((n) => n.startsWith("boundArtifactDigest:"));
  if (digestNote && boundDigest) {
    const expected = digestNote.slice("boundArtifactDigest:".length);
    if (expected !== "none" && expected !== boundDigest) {
      throw new CvrDomainError(
        "EVIDENCE_INTEGRITY",
        "artifact digest changed since assessment — reassess before review completion",
      );
    }
  }

  const reviewId =
    input.reviewId ??
    `review-${a.assessmentId.slice(-12)}-${claim.claimVersion ?? 1}`;
  const subject = buildReviewSubject({
    schemaVersion: 1,
    caseId,
    reviewId,
    evidenceObjectIds: [disclosure.disclosureId],
    evidenceDigests: boundDigest ? [boundDigest] : ["none"],
    sourceProvenanceIds: disclosure.sourceId
      ? [`${disclosure.sourceId}:${disclosure.sourceRevision ?? "0"}`]
      : [],
    claimId: claim.claimId,
    claimVersion: claim.claimVersion ?? a.claimVersion ?? 1,
    assessmentId: a.assessmentId,
    assessmentVersion: a.version,
    correctionStatus: disclosure.correctionStatus ?? "none",
    policyVersion: input.policyVersion ?? "cvr-phase2-tbear-1",
    reviewSchemaVersion: 1,
  });
  const subDigest = subjectDigest(subject);

  const attestation = deps.attestations.sign({
    caseId,
    reviewId,
    subject,
    session: input.session,
    role: authz.role,
    authorizationPolicyVersion: authz.policyVersion,
    decision: input.decision,
    decisionReason: input.rationale.trim(),
  });

  if (a.expertReviewState !== "IN_PROGRESS") {
    service.updateResearchAssessmentExpertReview(
      caseId,
      input.assessmentId,
      "IN_PROGRESS",
    );
  }

  service.completeResearchAssessmentExpertReview(caseId, input.assessmentId, {
    decision: input.decision,
    rationale: input.rationale.trim(),
    actorId: `${input.session.identity.issuer}::${input.session.identity.subject}`,
    actorSource: "oidc-webauthn-attestation",
    claimVersion: claim.claimVersion ?? a.claimVersion ?? 1,
    artifactDigest: boundDigest,
    identityAssurance: "AUTHENTICATED_HUMAN",
    authenticationMechanism: "OIDC+WebAuthn",
    signedAttestation: attestation,
    subjectDigest: subDigest,
  });

  return {
    assessment: service.getCase(caseId).researchAssessments[input.assessmentId]!,
    attestation,
    subject,
    subjectDigest: subDigest,
  };
}

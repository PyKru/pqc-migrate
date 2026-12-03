/**
 * Phase 2 M4 — versioned research assessments.
 * Separates source authenticity, scientific validity, confidence, and limitations.
 * Never silently overwrites; never treats confidence as severity.
 * F3 remediation: COMPLETED only via completeExpertReview with attributable record.
 
 *
 * SoT after CRI-TRANSFORM-01-B74 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/research/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import { CvrDomainError } from "../errors";
import { newCvrId } from "../ids";
import type { CvrCaseService } from "../service";
import type {
  CvrId,
  ExpertReviewState,
  ResearchAssessment,
  ScientificValidityDimension,
} from "../types";
import {
  assertClaimArtifactIntact,
  evaluateExpertReviewCurrency,
  type ExpertReviewCurrency,
} from "./integrity-gate";
import { normalizeClaim } from "./normalize";

export interface AssessClaimInput {
  claimId: CvrId;
  assessmentMethod?: string;
  technicalConclusion?: string;
  assessmentConfidence?: "high" | "medium" | "low" | "unknown";
  technicalSubstantiation?: ScientificValidityDimension;
  peerReviewOrPublicationStatus?: string;
  independentReproduction?: ScientificValidityDimension;
  replicationStatus?: ResearchAssessment["replicationStatus"];
  attackModelClarity?: string;
  complexityAssumptions?: string;
  practicalFeasibility?: ScientificValidityDimension;
  implementationSpecificity?: string;
  knownLimitations?: string[];
  correctionsOrDisputes?: string[];
  counterevidence?: string[];
  expertReviewState?: ExpertReviewState;
  notes?: string[];
  seed?: string;
  /** When set, marks this assessment as superseding a prior one. */
  supersedesAssessmentId?: CvrId;
  assessedAt?: string;
}

export interface AssessClaimResult {
  assessment: ResearchAssessment;
  normalizedWarnings: string[];
}

export interface CompleteExpertReviewInput {
  assessmentId: CvrId;
  decision: string;
  rationale: string;
  /**
   * Actor attestation. Phase 2 has no production IdP — authenticated claims are refused.
   * Use local-unauthenticated-attestation explicitly; identity is attributable but not verified.
   */
  actor: {
    actorId: string;
    actorSource: "local-unauthenticated-attestation";
    acknowledgment: "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED";
  };
}

function nextAssessmentVersion(
  service: CvrCaseService,
  caseId: CvrId,
  claimId: CvrId,
): number {
  const prior = Object.values(service.getCase(caseId).researchAssessments).filter(
    (a) => a.claimId === claimId,
  );
  return prior.length ? Math.max(...prior.map((a) => a.version)) + 1 : 1;
}

const CREATE_ALLOWED_REVIEW: ExpertReviewState[] = [
  "NOT_REQUIRED",
  "RECOMMENDED",
  "REQUIRED",
];

/**
 * Create a new versioned research assessment for a claim.
 * High-confidence theoretical results remain theoretical — not practical compromises.
 * Cannot set COMPLETED/IN_PROGRESS at creation (F3).
 */
export function assessClaim(
  service: CvrCaseService,
  caseId: CvrId,
  input: AssessClaimInput,
): AssessClaimResult {
  const agg = service.getCase(caseId);
  const claim = agg.claims[input.claimId];
  if (!claim || claim.caseId !== caseId) {
    throw new CvrDomainError(
      "MISSING_RELATIONSHIP",
      `claim not in case: ${input.claimId}`,
    );
  }
  const disclosure = agg.disclosures[claim.disclosureId];
  if (!disclosure) {
    throw new CvrDomainError(
      "MISSING_RELATIONSHIP",
      `claim disclosure missing: ${claim.disclosureId}`,
    );
  }

  // F1: refuse assessment against substituted artifact
  if (disclosure.retrievalStatus !== "unavailable") {
    assertClaimArtifactIntact(
      service,
      service.store,
      caseId,
      input.claimId,
      "research-assessment",
    );
  }

  // F4: refuse current assessment against retracted/corrected source
  if (
    disclosure.correctionStatus === "retracted" ||
    disclosure.correctionStatus === "corrected" ||
    disclosure.correctionStatus === "superseded"
  ) {
    throw new CvrDomainError(
      "STALE_ASSESSMENT",
      `refusing assessment: disclosure ${disclosure.correctionStatus}`,
      { disclosureId: disclosure.disclosureId },
    );
  }

  const normalized = normalizeClaim(service, caseId, input.claimId);
  const version = nextAssessmentVersion(service, caseId, input.claimId);

  if (input.supersedesAssessmentId) {
    const prior = agg.researchAssessments[input.supersedesAssessmentId];
    if (!prior || prior.claimId !== input.claimId) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `supersedesAssessmentId not bound to claim: ${input.supersedesAssessmentId}`,
      );
    }
  }

  if (
    input.expertReviewState &&
    !CREATE_ALLOWED_REVIEW.includes(input.expertReviewState)
  ) {
    throw new CvrDomainError(
      "INVALID_ARGUMENT",
      "cannot create assessment with expertReviewState COMPLETED or IN_PROGRESS — use completeExpertReview",
      { attempted: input.expertReviewState },
    );
  }

  const practicalFeasibility: ScientificValidityDimension =
    input.practicalFeasibility ??
    (normalized.theoreticalOnly || normalized.reducedRound
      ? "insufficient_evidence"
      : normalized.outcomeCategory === "PRACTICAL_ATTACK_DEMONSTRATED" &&
          claim.extractionOrigin === "HUMAN_REVIEWED"
        ? "partially_substantiated"
        : normalized.outcomeCategory === "PRACTICAL_ATTACK_DEMONSTRATED"
          ? "insufficient_evidence"
          : "unassessed");

  let expertReviewState: ExpertReviewState =
    input.expertReviewState ??
    (claim.expertReviewState === "COMPLETED" ||
    claim.expertReviewState === "IN_PROGRESS"
      ? "REQUIRED"
      : (claim.expertReviewState ??
        (normalized.theoreticalOnly ||
        !normalized.parameterSetKnown ||
        normalized.outcomeCategory === "PRACTICAL_ATTACK_DEMONSTRATED"
          ? "REQUIRED"
          : "RECOMMENDED")));

  if (!CREATE_ALLOWED_REVIEW.includes(expertReviewState)) {
    expertReviewState = "REQUIRED";
  }

  // Cap confidence for unsupported / unknown-parameter claims (F-P2-07 mitigation)
  let assessmentConfidence =
    input.assessmentConfidence ?? claim.confidence;
  if (
    normalized.outcomeCategory === "UNSUPPORTED_OR_UNCLEAR_CLAIM" ||
    !normalized.parameterSetKnown
  ) {
    if (assessmentConfidence === "high") {
      assessmentConfidence = "medium";
    }
  }

  const assessmentId = newCvrId(
    "research",
    input.seed ? { seed: input.seed } : undefined,
  );
  const assessedAt = input.assessedAt ?? new Date().toISOString();

  const limitations = [
    ...(input.knownLimitations ?? []),
    ...(claim.limitations ?? []),
    ...normalized.warnings,
  ];
  if (normalized.theoreticalOnly) {
    limitations.push(
      "Assessment confidence does not imply practical exploitability or organizational exposure",
    );
  }
  if (
    normalized.outcomeCategory === "PRACTICAL_ATTACK_DEMONSTRATED" &&
    claim.extractionOrigin !== "HUMAN_REVIEWED"
  ) {
    limitations.push(
      "Practical-impact category originates from extraction assertion — not independently established by this assessment",
    );
  }

  service.addResearchAssessment(caseId, {
    assessmentId,
    claimId: input.claimId,
    claimVersion: claim.claimVersion ?? normalized.claimVersion,
    version,
    assessedAt,
    assessmentMethod: input.assessmentMethod ?? "cvr-research-assess:structured",
    technicalConclusion:
      input.technicalConclusion ??
      `Normalized as ${normalized.outcomeCategory} / ${normalized.primitiveCategory}` +
        (normalized.parameterSetKnown
          ? ` (parameter set ${normalized.parameterSet})`
          : " (parameter set unknown)"),
    assessmentConfidence,
    sourceAuthenticity: disclosure.authenticityAssessment,
    researchProvenance: disclosure.provenance,
    technicalSubstantiation:
      input.technicalSubstantiation ??
      (normalized.outcomeCategory === "UNSUPPORTED_OR_UNCLEAR_CLAIM"
        ? "insufficient_evidence"
        : "theoretically_plausible"),
    peerReviewOrPublicationStatus:
      input.peerReviewOrPublicationStatus ?? "unassessed",
    independentReproduction: input.independentReproduction ?? "unassessed",
    replicationStatus: input.replicationStatus ?? "not_attempted",
    attackModelClarity:
      input.attackModelClarity ??
      (claim.attackModel ? "stated in claim" : "unclear"),
    complexityAssumptions:
      input.complexityAssumptions ??
      claim.attackComplexity ??
      claim.requiredResources ??
      "unspecified",
    practicalFeasibility,
    implementationSpecificity:
      input.implementationSpecificity ??
      claim.implementationScope ??
      "not implementation-specific",
    knownLimitations: [...new Set(limitations)],
    correctionsOrDisputes: input.correctionsOrDisputes ?? [],
    counterevidence: input.counterevidence ?? claim.counterevidence,
    expertReviewState,
    sourceArtifactReferences: [
      `disclosure:${disclosure.disclosureId}`,
      ...(disclosure.contentDigest
        ? [`digest:${disclosure.contentDigest}`]
        : []),
      ...claim.evidenceReferences,
    ],
    stale: false,
    supersedesAssessmentId: input.supersedesAssessmentId,
    notes: [
      ...(input.notes ?? []),
      `outOfScope:${normalized.outOfScope.join("|") || "none"}`,
      `boundClaimVersion:${claim.claimVersion ?? normalized.claimVersion}`,
      `boundArtifactDigest:${disclosure.contentDigest || "none"}`,
      "No organizational exposure or risk score is produced in Phase 2.",
    ],
  });

  if (input.supersedesAssessmentId) {
    service.markResearchAssessmentStale(
      caseId,
      input.supersedesAssessmentId,
      `superseded by ${assessmentId}`,
    );
  }

  const assessment =
    service.getCase(caseId).researchAssessments[assessmentId]!;
  return { assessment, normalizedWarnings: normalized.warnings };
}

export function detectStaleAssessments(
  service: CvrCaseService,
  caseId: CvrId,
  claimId?: CvrId,
): ResearchAssessment[] {
  const agg = service.getCase(caseId);
  const assessments = Object.values(agg.researchAssessments).filter(
    (a) => !claimId || a.claimId === claimId,
  );
  const stale: ResearchAssessment[] = [];

  for (const a of assessments) {
    if (a.stale) {
      stale.push(a);
      continue;
    }
    const claim = agg.claims[a.claimId];
    const disclosure = claim ? agg.disclosures[claim.disclosureId] : undefined;
    if (
      disclosure &&
      (disclosure.correctionStatus === "retracted" ||
        disclosure.correctionStatus === "corrected" ||
        disclosure.correctionStatus === "superseded")
    ) {
      stale.push(a);
      continue;
    }
    const newer = assessments.find(
      (x) =>
        x.claimId === a.claimId &&
        x.supersedesAssessmentId === a.assessmentId,
    );
    if (newer) stale.push(a);
  }
  return stale;
}

/**
 * Transition expert review — COMPLETED is refused here (use completeExpertReview).
 */
export function transitionExpertReview(
  service: CvrCaseService,
  caseId: CvrId,
  assessmentId: CvrId,
  next: ExpertReviewState,
): ResearchAssessment {
  if (next === "COMPLETED") {
    throw new CvrDomainError(
      "INVALID_ARGUMENT",
      "COMPLETED requires completeExpertReview with decision, rationale, and actor attestation",
    );
  }
  service.updateResearchAssessmentExpertReview(caseId, assessmentId, next);
  return service.getCase(caseId).researchAssessments[assessmentId]!;
}

/**
 * Authoritative expert-review completion (F3).
 * Status-only COMPLETED is not accepted. Identity is attributable attestation only —
 * Phase 2 does not provide cryptographic authentication of reviewers.
 */
export function completeExpertReview(
  service: CvrCaseService,
  caseId: CvrId,
  input: CompleteExpertReviewInput,
): ResearchAssessment {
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
  if (!input.decision?.trim() || !input.rationale?.trim()) {
    throw new CvrDomainError(
      "INVALID_ARGUMENT",
      "expert review requires non-empty decision and rationale",
    );
  }
  if (
    !input.actor?.actorId?.trim() ||
    input.actor.actorSource !== "local-unauthenticated-attestation" ||
    input.actor.acknowledgment !==
      "REVIEWER_IDENTITY_NOT_CRYPTOGRAPHICALLY_AUTHENTICATED"
  ) {
    throw new CvrDomainError(
      "INVALID_ARGUMENT",
      "expert review requires local-unauthenticated-attestation actor with explicit acknowledgment (no IdP in Phase 2)",
    );
  }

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

  // F1: integrity at completion time
  if (disclosure.retrievalStatus !== "unavailable") {
    assertClaimArtifactIntact(
      service,
      service.store,
      caseId,
      a.claimId,
      "expert-review-completion",
    );
  }

  // Claim version binding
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

  // Move to IN_PROGRESS then COMPLETED via service with review record in history
  if (a.expertReviewState !== "IN_PROGRESS") {
    service.updateResearchAssessmentExpertReview(
      caseId,
      input.assessmentId,
      "IN_PROGRESS",
    );
  }
  service.completeResearchAssessmentExpertReview(caseId, input.assessmentId, {
    decision: input.decision.trim(),
    rationale: input.rationale.trim(),
    actorId: input.actor.actorId.trim(),
    actorSource: input.actor.actorSource,
    claimVersion: claim.claimVersion ?? a.claimVersion ?? 1,
    artifactDigest: boundDigest,
    identityAssurance: "CLAIMED_UNAUTHENTICATED",
    authenticationMechanism: "none",
  });

  return service.getCase(caseId).researchAssessments[input.assessmentId]!;
}

/**
 * Whether an assessment may be treated as currently expert-reviewed.
 * M2: binds to live artifact digest, claim version, correction state, and review record.
 * Raw COMPLETED is insufficient. Does not establish scientific truth.
 */
export function isExpertReviewCurrent(
  service: CvrCaseService,
  caseId: CvrId,
  assessmentId: CvrId,
): {
  current: boolean;
  reason: string;
  currency: ExpertReviewCurrency;
} {
  const agg = service.getCase(caseId);
  const a = agg.researchAssessments[assessmentId];
  if (!a) {
    return { current: false, reason: "missing", currency: "UNKNOWN" };
  }
  const result = evaluateExpertReviewCurrency(
    service.store,
    caseId,
    a,
    agg,
  );
  return {
    current: result.current,
    reason: result.reason,
    currency: result.currency,
  };
}

/**
 * Explicit attestation assurance description.
 * Never upgrades claimed → authenticated; authenticated only when record says so
 * and currency evaluation accepted the signed-attestation structure.
 */
export function describeExpertReviewAttestation(
  service: CvrCaseService,
  caseId: CvrId,
  assessmentId: CvrId,
): {
  identityAssurance:
    | "UNATTRIBUTED"
    | "CLAIMED_UNAUTHENTICATED"
    | "AUTHENTICATED_SERVICE"
    | "AUTHENTICATED_HUMAN"
    | "MISSING";
  thirdPartyAttestation: false;
  cryptographicallyAuthenticatedReviewer: boolean;
  note: string;
} {
  const review = isExpertReviewCurrent(service, caseId, assessmentId);
  if (review.currency === "NOT_COMPLETED" || review.currency === "UNKNOWN") {
    return {
      identityAssurance: "MISSING",
      thirdPartyAttestation: false,
      cryptographicallyAuthenticatedReviewer: false,
      note: "No current expert-review attestation",
    };
  }
  if (review.currency === "INVALID") {
    return {
      identityAssurance: "UNATTRIBUTED",
      thirdPartyAttestation: false,
      cryptographicallyAuthenticatedReviewer: false,
      note: `Invalid review attestation: ${review.reason}`,
    };
  }
  const a = service.getCase(caseId).researchAssessments[assessmentId];
  const note = a?.notes.find((n) => n.startsWith("expertReviewRecord:"));
  if (note) {
    try {
      const raw = JSON.parse(note.slice("expertReviewRecord:".length)) as {
        identityAssurance?: string;
        cryptographicallyAuthenticatedReviewer?: boolean;
      };
      if (
        raw.identityAssurance === "AUTHENTICATED_HUMAN" &&
        raw.cryptographicallyAuthenticatedReviewer === true
      ) {
        return {
          identityAssurance: "AUTHENTICATED_HUMAN",
          thirdPartyAttestation: false,
          cryptographicallyAuthenticatedReviewer: true,
          note:
            "Reviewer authenticated via OIDC+WebAuthn with signed attestation; not third-party certified scientific truth",
        };
      }
    } catch {
      /* fall through to claimed */
    }
  }
  return {
    identityAssurance: "CLAIMED_UNAUTHENTICATED",
    thirdPartyAttestation: false,
    cryptographicallyAuthenticatedReviewer: false,
    note:
      "Reviewer actorId is claimed local attestation only; not authenticated human or third-party assurance",
  };
}

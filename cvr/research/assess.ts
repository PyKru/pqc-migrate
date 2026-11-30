/**
 * Phase 2 M4 — versioned research assessments.
 * Separates source authenticity, scientific validity, confidence, and limitations.
 * Never silently overwrites; never treats confidence as severity.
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

/**
 * Create a new versioned research assessment for a claim.
 * High-confidence theoretical results remain theoretical — not practical compromises.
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

  const practicalFeasibility: ScientificValidityDimension =
    input.practicalFeasibility ??
    (normalized.theoreticalOnly || normalized.reducedRound
      ? "insufficient_evidence"
      : normalized.outcomeCategory === "PRACTICAL_ATTACK_DEMONSTRATED"
        ? "partially_substantiated"
        : "unassessed");

  const expertReviewState: ExpertReviewState =
    input.expertReviewState ??
    claim.expertReviewState ??
    (normalized.theoreticalOnly || !normalized.parameterSetKnown
      ? "REQUIRED"
      : "RECOMMENDED");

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
    assessmentConfidence: input.assessmentConfidence ?? claim.confidence,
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

export function transitionExpertReview(
  service: CvrCaseService,
  caseId: CvrId,
  assessmentId: CvrId,
  next: ExpertReviewState,
): ResearchAssessment {
  service.updateResearchAssessmentExpertReview(caseId, assessmentId, next);
  return service.getCase(caseId).researchAssessments[assessmentId]!;
}

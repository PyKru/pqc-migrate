/**
 * Phase 2 M5 — technical scope assessment.
 * Determines precise technical boundaries; does NOT determine organizational exposure.
 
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
  CryptographicClaim,
  CryptographicScope,
  CvrId,
  ResearchAssessment,
  ScopeRelationship,
  TechnicalScopeConfidence,
} from "../types";
import { detectStaleAssessments, isExpertReviewCurrent } from "./assess";
import { assertClaimArtifactIntact } from "./integrity-gate";
import { normalizeClaim, type NormalizedClaimView } from "./normalize";

export interface ScopeAssessmentInput {
  claimId: CvrId;
  assessmentId?: CvrId;
  relationship?: ScopeRelationship;
  scopeConfidence?: TechnicalScopeConfidence;
  explicitlyOutOfScope?: string[];
  unknownAspects?: string[];
  evidenceNotes?: string[];
  seed?: string;
  /**
   * Explicit assessed evidence acceptance for EXACT scope.
   * Extraction alone cannot supply this — requires assessment + completed expert review
   * for practical-impact categories.
   */
  exactScopeAuthorizedByAssessment?: boolean;
}

export interface ScopeAssessmentResult {
  scope: CryptographicScope;
  normalized: NormalizedClaimView;
  reassessmentSignals: ReassessmentSignal[];
}

export interface ReassessmentSignal {
  kind:
    | "stale_assessment"
    | "stale_scope"
    | "disclosure_corrected"
    | "disclosure_retracted"
    | "claim_superseded"
    | "scope_broadening_refused"
    | "scope_narrowing";
  entityId: string;
  detail: string;
}

function inferScopeConfidence(
  normalized: NormalizedClaimView,
  claim: CryptographicClaim,
  assessment: ResearchAssessment | undefined,
  exactAuthorized: boolean,
): TechnicalScopeConfidence {
  if (!normalized.parameterSetKnown) {
    return normalized.theoreticalOnly ? "BROAD_THEORETICAL" : "UNKNOWN";
  }
  if (normalized.theoreticalOnly || normalized.reducedRound) {
    return "BOUNDED";
  }
  if (normalized.outcomeCategory === "UNSUPPORTED_OR_UNCLEAR_CLAIM") {
    return "REQUIRES_EXPERT_REVIEW";
  }

  const practical =
    normalized.outcomeCategory === "PRACTICAL_ATTACK_DEMONSTRATED";
  const extractionOnly =
    !assessment ||
    claim.extractionOrigin === "STRUCTURALLY_EXTRACTED" ||
    claim.extractionOrigin === "MODEL_ASSISTED" ||
    claim.extractionOrigin === "UNKNOWN";

  // F2: extraction cannot independently establish EXACT practical impact
  if (practical && (extractionOnly || !exactAuthorized)) {
    return "REQUIRES_EXPERT_REVIEW";
  }

  if (
    (normalized.outcomeCategory === "PARAMETER_SET_SPECIFIC_RESULT" ||
      normalized.outcomeCategory === "EXPERIMENTAL_RESULT" ||
      practical) &&
    exactAuthorized
  ) {
    return "EXACT";
  }

  if (
    normalized.outcomeCategory === "PARAMETER_SET_SPECIFIC_RESULT" ||
    normalized.outcomeCategory === "EXPERIMENTAL_RESULT"
  ) {
    // Parameter-set-specific without practical escalation → bounded until expert review for EXACT
    return assessment ? "BOUNDED" : "REQUIRES_EXPERT_REVIEW";
  }
  return "BOUNDED";
}

function inferRelationship(
  normalized: NormalizedClaimView,
  claim: CryptographicClaim,
  exactAuthorized: boolean,
): ScopeRelationship {
  if (normalized.outcomeCategory === "UNSUPPORTED_OR_UNCLEAR_CLAIM") {
    return "requires_expert_review";
  }
  if (!normalized.parameterSetKnown) return "unknown";
  if (normalized.theoreticalOnly || normalized.reducedRound) {
    return "potentially_affected";
  }
  if (
    normalized.outcomeCategory === "PRACTICAL_ATTACK_DEMONSTRATED" &&
    (!exactAuthorized || claim.extractionOrigin !== "HUMAN_REVIEWED")
  ) {
    return "requires_expert_review";
  }
  return exactAuthorized ? "affected" : "potentially_affected";
}

/**
 * Record technical scope for a claim. Evidence-backed; never expands beyond claim.
 */
export function assessTechnicalScope(
  service: CvrCaseService,
  caseId: CvrId,
  input: ScopeAssessmentInput,
): ScopeAssessmentResult {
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

  // F1: integrity gate
  if (disclosure.retrievalStatus !== "unavailable") {
    assertClaimArtifactIntact(
      service,
      service.store,
      caseId,
      input.claimId,
      "technical-scope",
    );
  }

  // F4: retracted sources cannot authorize current scope
  if (
    disclosure.correctionStatus === "retracted" ||
    disclosure.correctionStatus === "corrected" ||
    disclosure.correctionStatus === "superseded"
  ) {
    throw new CvrDomainError(
      "STALE_ASSESSMENT",
      `refusing technical scope: disclosure ${disclosure.correctionStatus}`,
    );
  }

  let assessment: ResearchAssessment | undefined;
  if (input.assessmentId) {
    assessment = agg.researchAssessments[input.assessmentId];
    if (!assessment) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `assessment not in case: ${input.assessmentId}`,
      );
    }
    if (assessment.stale) {
      throw new CvrDomainError(
        "STALE_ASSESSMENT",
        `refusing scope bound to stale assessment ${input.assessmentId}`,
      );
    }
  }

  const normalized = normalizeClaim(service, caseId, input.claimId);

  const reviewOk =
    assessment != null &&
    isExpertReviewCurrent(service, caseId, assessment.assessmentId).current;

  const exactAuthorized =
    input.exactScopeAuthorizedByAssessment === true &&
    assessment != null &&
    !assessment.stale &&
    (reviewOk ||
      (normalized.outcomeCategory !== "PRACTICAL_ATTACK_DEMONSTRATED" &&
        claim.extractionOrigin === "HUMAN_REVIEWED"));

  const scopeConfidence =
    input.scopeConfidence ??
    inferScopeConfidence(normalized, claim, assessment, exactAuthorized);
  const relationship =
    input.relationship ??
    inferRelationship(normalized, claim, exactAuthorized);

  // Refuse silent broadening
  if (input.scopeConfidence === "EXACT") {
    if (!normalized.parameterSetKnown) {
      throw new CvrDomainError(
        "INVALID_ARGUMENT",
        "refusing EXACT scope confidence without known parameter set",
      );
    }
    if (!exactAuthorized) {
      throw new CvrDomainError(
        "INVALID_ARGUMENT",
        "refusing EXACT scope: requires assessment authorization and (for practical impact) completed expert review",
      );
    }
  }

  const unknownAspects = [
    ...(input.unknownAspects ?? []),
    ...(!normalized.parameterSetKnown ? ["parameter set"] : []),
    ...(!claim.attackModel ? ["attack model"] : []),
    ...(!claim.requiredResources ? ["resource assumptions"] : []),
    ...(!claim.implementationScope ? ["implementation/version"] : []),
  ];

  const explicitlyOutOfScope = [
    ...(input.explicitlyOutOfScope ?? []),
    ...normalized.outOfScope,
  ];

  const scopeId = newCvrId("scope", input.seed ? { seed: input.seed } : undefined);

  service.addScope(caseId, {
    scopeId,
    claimId: input.claimId,
    assessmentId: input.assessmentId,
    primitive: claim.primitive ?? normalized.primitiveCategory,
    construction: claim.construction ?? normalized.construction,
    algorithmVariant: claim.algorithmFamily,
    parameterSet: normalized.parameterSetKnown ? normalized.parameterSet : undefined,
    securityAssumption: claim.securityAssumption,
    roundCount: normalized.reducedRound
      ? (claim.experimentalConditions ?? "reduced-round")
      : undefined,
    protocol: claim.protocolContext,
    implementation: claim.implementationScope,
    implementationVersion: claim.implementationVersion,
    attackModel: claim.attackModel,
    resourceAssumptions: claim.requiredResources
      ? [claim.requiredResources]
      : undefined,
    relationship,
    scopeConfidence,
    explicitlyOutOfScope: [...new Set(explicitlyOutOfScope)],
    unknownAspects: [...new Set(unknownAspects)],
    evidenceNotes: [
      ...(input.evidenceNotes ?? []),
      `outcomeCategory=${normalized.outcomeCategory}`,
      `primitiveCategory=${normalized.primitiveCategory}`,
      "Phase 2 scope is technical only — no organizational exposure determination",
    ],
    evidenceReferences: claim.evidenceReferences,
    stale: false,
  });

  const signals = collectReassessmentSignals(service, caseId, input.claimId);
  const scope = service.getCase(caseId).scopes[scopeId]!;
  return { scope, normalized, reassessmentSignals: signals };
}

export function collectReassessmentSignals(
  service: CvrCaseService,
  caseId: CvrId,
  claimId?: CvrId,
): ReassessmentSignal[] {
  const agg = service.getCase(caseId);
  const signals: ReassessmentSignal[] = [];

  for (const a of detectStaleAssessments(service, caseId, claimId)) {
    signals.push({
      kind: "stale_assessment",
      entityId: a.assessmentId,
      detail: `assessment v${a.version} stale or superseded`,
    });
  }

  for (const s of Object.values(agg.scopes)) {
    if (claimId && s.claimId !== claimId) continue;
    if (s.stale) {
      signals.push({
        kind: "stale_scope",
        entityId: s.scopeId,
        detail: "scope marked stale",
      });
    }
    const claim = agg.claims[s.claimId];
    const disclosure = claim ? agg.disclosures[claim.disclosureId] : undefined;
    if (disclosure?.correctionStatus === "retracted") {
      signals.push({
        kind: "disclosure_retracted",
        entityId: disclosure.disclosureId,
        detail: "disclosure retracted — scope/assessment require reassessment",
      });
    } else if (
      disclosure?.correctionStatus === "corrected" ||
      disclosure?.correctionStatus === "superseded"
    ) {
      signals.push({
        kind: "disclosure_corrected",
        entityId: disclosure.disclosureId,
        detail: `disclosure ${disclosure.correctionStatus}`,
      });
    }
    if (claim?.supersedesClaimId) {
      signals.push({
        kind: "claim_superseded",
        entityId: claim.claimId,
        detail: `supersedes ${claim.supersedesClaimId}`,
      });
    }
  }

  return signals;
}

/**
 * Propagate correction/retraction: preserve prior records, mark stale, emit signals.
 */
export function propagateDisclosureChange(
  service: CvrCaseService,
  caseId: CvrId,
  disclosureId: CvrId,
): ReassessmentSignal[] {
  const agg = service.getCase(caseId);
  const disclosure = agg.disclosures[disclosureId];
  if (!disclosure) {
    throw new CvrDomainError(
      "ENTITY_NOT_FOUND",
      `disclosure missing: ${disclosureId}`,
    );
  }

  const claimIds = Object.values(agg.claims)
    .filter((c) => c.disclosureId === disclosureId)
    .map((c) => c.claimId);

  for (const claimId of claimIds) {
    for (const a of Object.values(agg.researchAssessments).filter(
      (x) => x.claimId === claimId && !x.stale,
    )) {
      service.markResearchAssessmentStale(
        caseId,
        a.assessmentId,
        `disclosure ${disclosure.correctionStatus}`,
      );
    }
    for (const s of Object.values(agg.scopes).filter(
      (x) => x.claimId === claimId && !x.stale,
    )) {
      service.markScopeStale(
        caseId,
        s.scopeId,
        `disclosure ${disclosure.correctionStatus}`,
      );
    }
  }

  return collectReassessmentSignals(service, caseId);
}

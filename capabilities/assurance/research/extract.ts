/**
 * Phase 2 M2 — structured claim extraction from ingested disclosures.
 * Supports JSON research fixtures with explicit claims[]; never invents precision.
 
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
  ClaimExtractionOrigin,
  ClaimOutcomeCategory,
  CryptographicClaim,
  CvrId,
  ExpertReviewState,
} from "../types";
import { assertArtifactIntactForConsumption } from "./integrity-gate";

export interface ExtractedClaimInput {
  claimType?: string;
  primitive?: string;
  construction?: string;
  algorithmFamily?: string;
  parameterSet?: string;
  parameterSetKnown?: boolean;
  securityAssumption?: string;
  protocolContext?: string;
  implementationScope?: string;
  implementationVersion?: string;
  attackModel?: string;
  attackComplexity?: string;
  successProbability?: string;
  experimentalConditions?: string;
  requiredResources?: string;
  attackerCapabilities?: string;
  claimedOutcome?: string;
  outcomeCategory?: ClaimOutcomeCategory;
  evidenceReferences?: string[];
  fieldEvidence?: Record<string, string[]>;
  extractionOrigin?: ClaimExtractionOrigin;
  extractionConfidence?: "high" | "medium" | "low" | "unknown";
  limitations?: string[];
  counterevidence?: string[];
  expertReviewState?: ExpertReviewState;
  seed?: string;
  supersedesClaimId?: CvrId;
}

export interface ExtractClaimsOptions {
  /** Override structured claims (tests). */
  structuredClaims?: ExtractedClaimInput[];
  defaultOrigin?: ClaimExtractionOrigin;
  /**
   * When true, refuse HUMAN_REVIEWED labels (guards false elevation).
   * Set for any automated/model-assisted pipeline path.
   */
  refuseHumanReviewedLabel?: boolean;
}

export interface ExtractClaimsResult {
  claims: CryptographicClaim[];
  warnings: string[];
}

interface FixtureDoc {
  title?: string;
  abstract?: string;
  body?: string;
  claims?: ExtractedClaimInput[];
  headlineClaim?: string;
}

/**
 * Extract claims from a disclosure's stored JSON artifact (or structured payload).
 * Model-assisted paths must set extractionOrigin=MODEL_ASSISTED and keep unknowns.
 */
export function extractClaimsFromDisclosure(
  service: CvrCaseService,
  caseId: CvrId,
  disclosureId: CvrId,
  options?: ExtractClaimsOptions,
): ExtractClaimsResult {
  const agg = service.getCase(caseId);
  const disclosure = agg.disclosures[disclosureId];
  if (!disclosure || disclosure.caseId !== caseId) {
    throw new CvrDomainError(
      "MISSING_RELATIONSHIP",
      `disclosure not in case: ${disclosureId}`,
    );
  }

  // F1 + M3 Option A: verify exact bytes once; consume those bytes (do not re-open path).
  let verifiedBytes: Buffer | undefined;
  if (disclosure.retrievalStatus !== "unavailable") {
    const intact = assertArtifactIntactForConsumption(
      service,
      service.store,
      caseId,
      disclosureId,
      "claim-extraction",
    );
    verifiedBytes = intact.bytes;
  }

  const warnings: string[] = [];
  let structured: ExtractedClaimInput[] = options?.structuredClaims ?? [];

  if (!structured.length && disclosure.contentLocation) {
    if (!verifiedBytes) {
      throw new CvrDomainError(
        "EVIDENCE_INTEGRITY",
        "refusing extraction: no verified artifact bytes",
      );
    }
    const raw = verifiedBytes.toString("utf8");
    let doc: FixtureDoc;
    try {
      doc = JSON.parse(raw) as FixtureDoc;
    } catch {
      throw new CvrDomainError(
        "INGEST_REJECTED",
        "disclosure artifact is not valid JSON for extraction",
      );
    }
    if (doc.headlineClaim && (!doc.claims || doc.claims.length === 0)) {
      warnings.push(
        "headline present without structured claims — headline not extracted as verified claim",
      );
    }
    if (doc.headlineClaim && doc.claims?.length) {
      warnings.push(
        "headline may overstate body claims — assessments must cite body evidence",
      );
    }
    if (doc.abstract && doc.body && doc.claims?.length) {
      warnings.push(
        "abstract and technical body both present — prefer body-scoped evidence references",
      );
    }
    structured = doc.claims ?? [];
  }

  if (!structured.length) {
    throw new CvrDomainError(
      "INVALID_ARGUMENT",
      "no extractable structured claims (refusing to invent claims from prose alone)",
    );
  }

  const claims: CryptographicClaim[] = [];
  let versionBase = Object.values(agg.claims).filter(
    (c) => c.disclosureId === disclosureId,
  ).length;

  for (const c of structured) {
    const origin =
      c.extractionOrigin ?? options?.defaultOrigin ?? "STRUCTURALLY_EXTRACTED";

    if (
      origin === "HUMAN_REVIEWED" &&
      (options?.refuseHumanReviewedLabel ||
        options?.defaultOrigin === "MODEL_ASSISTED")
    ) {
      throw new CvrDomainError(
        "INVALID_ARGUMENT",
        "refusing false HUMAN_REVIEWED label for automated/model-assisted extraction",
      );
    }

    const evidence = c.evidenceReferences ?? [];
    const evidenceRefs =
      evidence.length > 0
        ? evidence
        : disclosure.contentDigest
          ? [`disclosure:${disclosureId}:digest:${disclosure.contentDigest}`]
          : [];

    if (evidenceRefs.length === 0) {
      throw new CvrDomainError(
        "INVALID_ARGUMENT",
        "claim missing supporting evidence references",
      );
    }

    // Cross-case claim substitution guard: evidence refs must not point at other cases
    for (const ref of evidenceRefs) {
      const m = /^case:([^:]+)/.exec(ref);
      if (m && m[1] !== caseId) {
        throw new CvrDomainError(
          "CROSS_CASE_ISOLATION",
          `evidence reference escapes case boundary: ${ref}`,
        );
      }
    }

    const parameterSetKnown =
      c.parameterSetKnown ??
      (c.parameterSet != null &&
        c.parameterSet !== "" &&
        c.parameterSet.toLowerCase() !== "unknown");

    if (c.parameterSet && c.parameterSetKnown === false) {
      warnings.push(
        "contradictory parameter metadata — treating parameter set as unknown",
      );
    }

    versionBase += 1;
    const claimId = newCvrId("claim", c.seed ? { seed: c.seed } : undefined);

    const confidence =
      origin === "MODEL_ASSISTED"
        ? (c.extractionConfidence ?? "low")
        : (c.extractionConfidence ?? "medium");

    // Extraction cannot forge COMPLETED expert review or treat practical impact as settled.
    let expertReviewState: ExpertReviewState =
      c.expertReviewState === "COMPLETED" || c.expertReviewState === "IN_PROGRESS"
        ? "REQUIRED"
        : (c.expertReviewState ??
          (origin === "MODEL_ASSISTED" || !parameterSetKnown
            ? "REQUIRED"
            : "RECOMMENDED"));

    const practicalAsserted =
      c.outcomeCategory === "PRACTICAL_ATTACK_DEMONSTRATED";
    if (practicalAsserted && origin !== "HUMAN_REVIEWED") {
      warnings.push(
        "practical-impact claim from non-human-reviewed extraction remains an assertion — exact scope requires assessment + expert review",
      );
      expertReviewState = "REQUIRED";
    }

    const boundDigest = disclosure.contentDigest
      ? [`bound-digest:${disclosure.contentDigest}`]
      : [];

    service.addClaim(caseId, {
      claimId,
      disclosureId,
      claimType: c.claimType ?? "cryptographic-research-claim",
      primitive: c.primitive,
      construction: c.construction,
      algorithmFamily: c.algorithmFamily,
      parameterSet: parameterSetKnown ? c.parameterSet : undefined,
      parameterSetKnown: parameterSetKnown && c.parameterSetKnown !== false,
      securityAssumption: c.securityAssumption,
      protocolContext: c.protocolContext,
      implementationScope: c.implementationScope,
      implementationVersion: c.implementationVersion,
      attackModel: c.attackModel,
      attackComplexity: c.attackComplexity,
      successProbability: c.successProbability,
      experimentalConditions: c.experimentalConditions,
      requiredResources: c.requiredResources,
      attackerCapabilities: c.attackerCapabilities,
      claimedOutcome: c.claimedOutcome,
      outcomeCategory: c.outcomeCategory,
      evidenceReferences: [...evidenceRefs, ...boundDigest],
      fieldEvidence: c.fieldEvidence,
      extractionMethod: `cvr-research-extract:${origin}`,
      extractionOrigin: origin,
      extractionConfidence: confidence,
      expertReviewStatus:
        expertReviewState === "REQUIRED" || expertReviewState === "RECOMMENDED"
          ? "pending"
          : "not_required",
      expertReviewState,
      confidence: confidence === "unknown" ? "unknown" : confidence,
      limitations: [
        ...(c.limitations ?? []),
        ...(practicalAsserted && origin !== "HUMAN_REVIEWED"
          ? [
              "Extracted practical-impact assertion is not an assessed technical conclusion",
            ]
          : []),
      ],
      counterevidence: c.counterevidence,
      claimVersion: versionBase,
      supersedesClaimId: c.supersedesClaimId,
    });
    claims.push(service.getCase(caseId).claims[claimId]!);
  }

  return { claims, warnings };
}

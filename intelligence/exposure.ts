/**
 * Evidence-backed exposure assessment.
 * Never promotes weak research + strong inventory (or vice versa) to CONFIRMED_AFFECTED.
 * E2E-EXP-01: decisive states require INTACT integrity for passive artifact evidence.
 */

import { createHash } from "node:crypto";
import type { CryptographicAsset } from "../discovery/types";
import type { ArtifactIntegrityCheck } from "../discovery/collectors/passive-network/types";
import type {
  CryptographicFinding,
  ExposureAssessment,
  ExposureEvidenceTrustLineage,
  InventoryMatch,
  ResearchFindingStatus,
} from "./types";
import {
  INTELLIGENCE_PACKAGE_VERSION,
  KNOWLEDGE_BASE_VERSION,
} from "./types";
import {
  buildTrustByAssetId,
  type AssetEvidenceTrustResult,
  type EvidenceTrustContext,
} from "./evidence-trust";

function assessmentId(
  findingId: string,
  assetId: string,
  state: string,
  kb: string
): string {
  return createHash("sha256")
    .update(`exp|${findingId}|${assetId}|${state}|${kb}`)
    .digest("hex")
    .slice(0, 28);
}

function researchEstablished(status: ResearchFindingStatus): boolean {
  return (
    status === "CLAIM_EXTRACTED" ||
    status === "INDEPENDENTLY_CORROBORATED" ||
    status === "EXPERT_REVIEWED" ||
    status === "SOURCE_VERIFIED"
  );
}

function requiredConditionsUnknown(finding: CryptographicFinding): boolean {
  return finding.applicabilityConditions.some(
    (c) => c.required && c.status === "unknown"
  );
}

function requiredConditionsUnsatisfied(finding: CryptographicFinding): boolean {
  return finding.applicabilityConditions.some(
    (c) => c.required && c.status === "unsatisfied"
  );
}

function needsExpertReview(finding: CryptographicFinding): boolean {
  if (finding.findingType === "mathematical-cryptanalysis") {
    // Theoretical advances without demonstrated practicality
    if (!finding.attackModel.demonstrated && finding.attackModel.asymptotic) {
      return true;
    }
  }
  if (finding.confidence.level === "unknown") return true;
  return finding.applicabilityConditions.some((c) =>
    c.description.toLowerCase().includes("expert")
  );
}

function lineageFromTrust(
  trust: AssetEvidenceTrustResult | undefined,
): ExposureEvidenceTrustLineage | undefined {
  if (!trust) return undefined;
  if (!trust.requiresPassiveIntegrity) {
    return {
      required: false,
      trusted: true,
      decisionConstraint: "none",
      artifactChecks: [],
    };
  }
  const unverified = trust.checks.some((c) => c.status === "UNVERIFIED");
  return {
    required: true,
    trusted: trust.trusted,
    decisionConstraint: trust.trusted
      ? "none"
      : unverified
        ? "integrity-unverified-blocks-decisive-state"
        : "integrity-failure-blocks-decisive-state",
    artifactChecks: trust.checks.map((c) => ({
      sourcePath: c.sourcePath,
      status: c.status,
      expectedSha256: c.expectedSha256,
      currentSha256: c.currentSha256,
      detail: c.detail,
      authoritative: c.authoritative,
    })),
    blockingReason: trust.blockingReason,
  };
}

/**
 * Block CONFIRMED_AFFECTED / NOT_AFFECTED_BY_THIS_FINDING when passive evidence
 * is not integrity-trusted. Preserve the intended scientific rationale in notes.
 */
function applyIntegrityGate(
  draft: ExposureAssessment,
  trust: AssetEvidenceTrustResult | undefined,
): ExposureAssessment {
  const evidenceTrust = lineageFromTrust(trust);
  if (!evidenceTrust || evidenceTrust.trusted || !evidenceTrust.required) {
    return { ...draft, evidenceTrust };
  }

  if (
    draft.state !== "CONFIRMED_AFFECTED" &&
    draft.state !== "NOT_AFFECTED_BY_THIS_FINDING"
  ) {
    return { ...draft, evidenceTrust };
  }

  const state = "UNKNOWN" as const;
  return {
    ...draft,
    assessmentId: assessmentId(
      draft.findingId,
      draft.assetId,
      state,
      draft.knowledgeBaseVersion,
    ),
    state,
    confidence: {
      level: "unknown",
      rationale: [
        "Integrity verification did not establish INTACT passive evidence for this asset.",
        "Missing or failed integrity must not be interpreted as proof of safety or confirmed impact.",
        ...draft.confidence.rationale,
      ],
    },
    missingEvidence: [
      ...draft.missingEvidence,
      evidenceTrust.blockingReason ??
        "Passive artifact integrity verification (INTACT) required for decisive exposure states.",
      ...evidenceTrust.artifactChecks
        .filter((c) => c.status !== "INTACT")
        .map((c) => `${c.sourcePath || "(no-path)"}: ${c.status} — ${c.detail}`),
    ],
    applicabilityNotes: [
      ...draft.applicabilityNotes,
      `Integrity gate replaced decisive state ${draft.state} with UNKNOWN.`,
    ],
    evidenceTrust,
  };
}

export interface AssessExposuresOptions {
  assessedAt?: string;
  prior?: ExposureAssessment[];
  /** Inventory assets — required to bind matches to evidence source paths. */
  assets?: CryptographicAsset[];
  /**
   * Integrity checks from verifyPassive* APIs.
   * Omitting checks for passive-backed assets fails closed (no decisive states).
   */
  artifactIntegrity?: ArtifactIntegrityCheck[];
  checksBySourcePath?: EvidenceTrustContext["checksBySourcePath"];
  /** INV-CUST: receipts minted from verified artifact bytes (required for bound digests). */
  inventoryCustodyReceipts?: import("../discovery/inventory-custody").InventoryCustodyReceipt[];
}

export function assessExposures(
  findings: CryptographicFinding[],
  matches: InventoryMatch[],
  options?: AssessExposuresOptions
): ExposureAssessment[] {
  const assessedAt = options?.assessedAt ?? new Date().toISOString();
  const byFinding = new Map(findings.map((f) => [f.id, f]));
  const exposures: ExposureAssessment[] = [];

  const checksBySourcePath =
    options?.checksBySourcePath ??
    (options?.artifactIntegrity
      ? new Map(options.artifactIntegrity.map((c) => [c.sourcePath, c]))
      : undefined);

  const trustByAsset = buildTrustByAssetId(matches, {
    assets: options?.assets,
    checksBySourcePath,
    inventoryCustodyReceipts: options?.inventoryCustodyReceipts,
  });

  // Group matches by finding+asset (environment already in asset id typically)
  const groups = new Map<string, InventoryMatch[]>();
  for (const m of matches) {
    const key = `${m.findingId}::${m.assetId}`;
    const list = groups.get(key) ?? [];
    list.push(m);
    groups.set(key, list);
  }

  for (const [key, group] of groups) {
    const [findingId, assetId] = key.split("::");
    const finding = byFinding.get(findingId);
    if (!finding) continue;
    const trust = trustByAsset.get(assetId);

    const supporting: string[] = [];
    const contradicting: string[] = [];
    const missing: string[] = [];
    const notes: string[] = [];
    const observationIds = [...new Set(group.flatMap((m) => m.observationIds))];

    const push = (draft: ExposureAssessment) => {
      exposures.push(applyIntegrityGate(draft, trust));
    };

    if (finding.status === "RETRACTED") {
      const state = "NOT_AFFECTED_BY_THIS_FINDING" as const;
      push({
        assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
        findingId,
        assetId,
        matchIds: group.map((m) => m.matchId),
        observationIds,
        state,
        confidence: {
          level: "high",
          rationale: ["Finding status is RETRACTED."],
        },
        supportingEvidence: [],
        contradictingEvidence: ["Research claim retracted."],
        missingEvidence: [],
        applicabilityNotes: ["Retraction supersedes prior positive exposure claims for this finding."],
        assessedAt,
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        engineVersion: INTELLIGENCE_PACKAGE_VERSION,
      });
      continue;
    }

    if (finding.status === "UNASSESSED" || finding.status === "DISPUTED") {
      const state = "UNKNOWN" as const;
      push({
        assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
        findingId,
        assetId,
        matchIds: group.map((m) => m.matchId),
        observationIds,
        state,
        confidence: {
          level: "low",
          rationale: [`Research status ${finding.status} is insufficient for exposure confirmation.`],
        },
        supportingEvidence: group.map((m) => m.rationale),
        contradictingEvidence: [],
        missingEvidence: ["Scientifically established research claim."],
        applicabilityNotes: [
          "Inventory similarity must not elevate unverified research to confirmed exposure.",
        ],
        assessedAt,
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        engineVersion: INTELLIGENCE_PACKAGE_VERSION,
      });
      continue;
    }

    const notApplicable = group.every((m) => m.relationshipStrength === "NOT_APPLICABLE");
    if (notApplicable) {
      const state = "NOT_AFFECTED_BY_THIS_FINDING" as const;
      push({
        assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
        findingId,
        assetId,
        matchIds: group.map((m) => m.matchId),
        observationIds,
        state,
        confidence: {
          level: "medium",
          rationale: group.flatMap((m) => m.confidence.rationale),
        },
        supportingEvidence: [],
        contradictingEvidence: group.map((m) => m.rationale),
        missingEvidence: [],
        applicabilityNotes: [
          "Evaluated against this finding only — not a claim of general security.",
        ],
        assessedAt,
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        engineVersion: INTELLIGENCE_PACKAGE_VERSION,
      });
      continue;
    }

    if (requiredConditionsUnsatisfied(finding)) {
      const state = "NOT_AFFECTED_BY_THIS_FINDING" as const;
      push({
        assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
        findingId,
        assetId,
        matchIds: group.map((m) => m.matchId),
        observationIds,
        state,
        confidence: {
          level: "medium",
          rationale: ["Required applicability conditions are unsatisfied."],
        },
        supportingEvidence: [],
        contradictingEvidence: finding.applicabilityConditions
          .filter((c) => c.required && c.status === "unsatisfied")
          .map((c) => c.description),
        missingEvidence: [],
        applicabilityNotes: ["Applicability conditions exclude this asset for this finding."],
        assessedAt,
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        engineVersion: INTELLIGENCE_PACKAGE_VERSION,
      });
      continue;
    }

    for (const m of group) {
      supporting.push(`${m.matchingRule}: ${m.rationale}`);
      missing.push(...m.unresolvedQuestions);
      if (
        m.observationKind === "INFERRED" ||
        m.detectionCategory === "COMMENT_MATCH" ||
        m.detectionCategory === "STRING_LITERAL_MATCH"
      ) {
        contradicting.push(
          `Weak inventory evidence (${m.observationKind}${m.detectionCategory ? `/${m.detectionCategory}` : ""}).`
        );
      }
      if (m.matchingRule.includes("capability")) {
        contradicting.push("Capability without confirmed usage.");
      }
    }

    if (needsExpertReview(finding) && researchEstablished(finding.status)) {
      const state = "REQUIRES_EXPERT_REVIEW" as const;
      notes.push(
        "Mathematical/theoretical result requires cryptographic interpretation beyond deterministic matching."
      );
      push({
        assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
        findingId,
        assetId,
        matchIds: group.map((m) => m.matchId),
        observationIds,
        state,
        confidence: {
          level: "low",
          rationale: [
            "Deterministic engine cannot confirm practical organizational exposure.",
            ...finding.confidence.rationale,
          ],
        },
        supportingEvidence: supporting,
        contradictingEvidence: contradicting,
        missingEvidence: [
          ...missing,
          "Independent cryptographic expert review of practical significance.",
        ],
        applicabilityNotes: notes,
        assessedAt,
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        engineVersion: INTELLIGENCE_PACKAGE_VERSION,
      });
      continue;
    }

    const strongInventory = group.some(
      (m) =>
        (m.observationKind === "DIRECTLY_OBSERVED" ||
          m.observationKind === "PARSED_FROM_CONFIGURATION" ||
          m.observationKind === "PARSED_FROM_TELEMETRY") &&
        m.confidence.level === "high" &&
        (m.relationshipStrength === "DIRECTLY_AFFECTS" ||
          m.relationshipStrength === "IMPLEMENTATION_SPECIFIC")
    );

    const weakInventory = group.every(
      (m) =>
        m.confidence.level === "low" ||
        m.observationKind === "INFERRED" ||
        m.detectionCategory === "COMMENT_MATCH" ||
        m.detectionCategory === "STRING_LITERAL_MATCH" ||
        m.matchingRule.includes("capability") ||
        m.matchingRule.includes("advertised")
    );

    if (requiredConditionsUnknown(finding) || weakInventory || !strongInventory) {
      const state = "POTENTIALLY_AFFECTED" as const;
      if (requiredConditionsUnknown(finding)) {
        missing.push("One or more required applicability conditions remain unknown.");
      }
      if (!researchEstablished(finding.status)) {
        missing.push("Research claim not sufficiently established for confirmation.");
      }
      push({
        assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
        findingId,
        assetId,
        matchIds: group.map((m) => m.matchId),
        observationIds,
        state,
        confidence: {
          level: weakInventory ? "low" : "medium",
          rationale: [
            "Evidence suggests possible exposure but confirmation criteria are not met.",
            ...group.flatMap((m) => m.confidence.rationale),
          ],
        },
        supportingEvidence: supporting,
        contradictingEvidence: contradicting,
        missingEvidence: [...new Set(missing)],
        applicabilityNotes: notes,
        assessedAt,
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        engineVersion: INTELLIGENCE_PACKAGE_VERSION,
      });
      continue;
    }

    // CONFIRMED only when research established, strong inventory, conditions ok, not expert-only
    if (
      researchEstablished(finding.status) &&
      strongInventory &&
      !requiredConditionsUnknown(finding) &&
      finding.status !== "SUPERSEDED"
    ) {
      // Implementation vulns / deprecations with direct evidence may confirm
      const confirmableTypes = new Set([
        "implementation-vulnerability",
        "standards-deprecation",
        "practical-attack",
        "protocol-vulnerability",
        "parameter-set-weakness",
        "side-channel",
        "cryptographic-misuse",
        "key-management-weakness",
        "randomness-weakness",
      ]);
      if (!confirmableTypes.has(finding.findingType)) {
        const state = "REQUIRES_EXPERT_REVIEW" as const;
        push({
          assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
          findingId,
          assetId,
          matchIds: group.map((m) => m.matchId),
          observationIds,
          state,
          confidence: {
            level: "medium",
            rationale: [
              `Finding type ${finding.findingType} is not auto-confirmable without expert review.`,
            ],
          },
          supportingEvidence: supporting,
          contradictingEvidence: contradicting,
          missingEvidence: ["Expert confirmation of practical impact."],
          applicabilityNotes: notes,
          assessedAt,
          knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
          engineVersion: INTELLIGENCE_PACKAGE_VERSION,
        });
        continue;
      }

      const state = "CONFIRMED_AFFECTED" as const;
      push({
        assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
        findingId,
        assetId,
        matchIds: group.map((m) => m.matchId),
        observationIds,
        state,
        confidence: {
          level: "high",
          rationale: [
            "Research claim established for assessment purposes.",
            "Direct inventory evidence with applicable relationship.",
            "Required applicability conditions satisfied or absent.",
          ],
        },
        supportingEvidence: supporting,
        contradictingEvidence: contradicting,
        missingEvidence: missing,
        applicabilityNotes: notes,
        assessedAt,
        knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
        engineVersion: INTELLIGENCE_PACKAGE_VERSION,
      });
      continue;
    }

    const state = "UNKNOWN" as const;
    push({
      assessmentId: assessmentId(findingId, assetId, state, KNOWLEDGE_BASE_VERSION),
      findingId,
      assetId,
      matchIds: group.map((m) => m.matchId),
      observationIds,
      state,
      confidence: {
        level: "unknown",
        rationale: ["Insufficient evidence to classify exposure state."],
      },
      supportingEvidence: supporting,
      contradictingEvidence: contradicting,
      missingEvidence: missing.length ? missing : ["Additional discovery evidence required."],
      applicabilityNotes: notes,
      assessedAt,
      knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
      engineVersion: INTELLIGENCE_PACKAGE_VERSION,
    });
  }

  // Link prior assessments when provided (reassessment)
  if (options?.prior?.length) {
    for (const exp of exposures) {
      const prior = options.prior.find(
        (p) => p.findingId === exp.findingId && p.assetId === exp.assetId
      );
      if (prior && prior.state !== exp.state) {
        exp.priorAssessmentId = prior.assessmentId;
        exp.changeReason = `State changed from ${prior.state} to ${exp.state}.`;
      } else if (prior) {
        exp.priorAssessmentId = prior.assessmentId;
        exp.changeReason = "Reassessed with equivalent state; historical record preserved.";
      }
    }
  }

  return exposures.sort((a, b) => a.assessmentId.localeCompare(b.assessmentId));
}

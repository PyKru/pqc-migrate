/**
 * Migration recommendations — actionable, evidence-linked, never auto-executed.
 */

import { createHash } from "node:crypto";
import type { CryptographicAsset } from "../discovery/types";
import type {
  CryptographicFinding,
  ExposureAssessment,
  MigrationRecommendation,
  PriorityTier,
  RecommendationAction,
} from "./types";

function recId(exposureId: string, action: string): string {
  return createHash("sha256")
    .update(`rec|${exposureId}|${action}`)
    .digest("hex")
    .slice(0, 24);
}

function actionFor(
  finding: CryptographicFinding,
  exposure: ExposureAssessment,
  asset?: CryptographicAsset
): RecommendationAction {
  if (exposure.state === "NOT_AFFECTED_BY_THIS_FINDING") {
    return "no-immediate-change";
  }
  if (exposure.state === "REQUIRES_EXPERT_REVIEW") {
    return "obtain-expert-review";
  }
  if (exposure.state === "UNKNOWN") {
    return "investigate-unknown-usage";
  }
  switch (finding.findingType) {
    case "standards-deprecation":
      if (asset?.assetType === "certificate") return "reissue-certificates";
      return "replace-algorithm";
    case "implementation-vulnerability":
      return asset?.assetType === "dependency"
        ? "upgrade-dependency"
        : "upgrade-implementation";
    case "parameter-set-weakness":
      return "change-parameter-set";
    case "protocol-vulnerability":
      return "disable-protocol-config";
    case "mathematical-cryptanalysis":
      return "monitor-pending-research";
    default:
      if (asset?.algorithmFamily === "OTHER" || asset?.algorithmFamily === "UNKNOWN") {
        return "investigate-unknown-usage";
      }
      return "monitor-pending-research";
  }
}

function priorityFor(
  finding: CryptographicFinding,
  exposure: ExposureAssessment,
  asset?: CryptographicAsset
): { tier: PriorityTier; explanation: string[] } {
  // Confidence never inflates priority into confirmation
  if (exposure.state === "NOT_AFFECTED_BY_THIS_FINDING") {
    return {
      tier: "none",
      explanation: ["Not affected by this finding — no migration action required for this claim."],
    };
  }
  if (exposure.state === "REQUIRES_EXPERT_REVIEW") {
    return {
      tier: "medium",
      explanation: [
        "Expert cryptographic review needed before operational changes.",
        "Do not treat theoretical advances as confirmed production vulnerabilities.",
      ],
    };
  }
  if (exposure.state === "UNKNOWN") {
    return {
      tier: "low",
      explanation: ["Insufficient evidence; investigate before prioritizing migration work."],
    };
  }

  const internetFacing = asset?.endpoint || asset?.assetType === "tls-endpoint";
  const production = (asset?.environment ?? "").toLowerCase() === "production";
  const hndl =
    finding.attackModel.offline &&
    (finding.findingType === "standards-deprecation" ||
      finding.securityImpact.toLowerCase().includes("harvest") ||
      finding.securityImpact.toLowerCase().includes("decrypt"));

  if (exposure.state === "CONFIRMED_AFFECTED") {
    if (production && internetFacing) {
      return {
        tier: finding.findingType === "implementation-vulnerability" ? "critical" : "high",
        explanation: [
          "Confirmed exposure on production internet-facing asset.",
          `Finding type: ${finding.findingType}.`,
          hndl ? "Harvest-now-decrypt-later relevance indicated by attack model/impact text." : "HNDL relevance not specifically indicated.",
        ],
      };
    }
    return {
      tier: "high",
      explanation: [
        "Confirmed exposure with direct evidence.",
        production ? "Production environment." : `Environment: ${asset?.environment ?? "unspecified"}.`,
      ],
    };
  }

  // POTENTIALLY_AFFECTED
  if (production && internetFacing) {
    return {
      tier: "medium",
      explanation: [
        "Potential exposure on production/internet-facing asset — confirm applicability before change.",
        `Exposure confidence: ${exposure.confidence.level}.`,
      ],
    };
  }
  return {
    tier: "monitor",
    explanation: [
      "Potential exposure with incomplete evidence — monitor and gather missing evidence.",
      `Missing: ${exposure.missingEvidence.slice(0, 3).join("; ") || "n/a"}.`,
    ],
  };
}

function verificationFor(
  action: RecommendationAction,
  asset?: CryptographicAsset
): string[] {
  const base = [
    "Re-run discovery against the same allowlisted scope.",
    "Compare observation IDs and evidence fingerprints before vs after.",
    "Reassess the research finding against the updated inventory.",
  ];
  switch (action) {
    case "upgrade-dependency":
      return [
        ...base,
        "Confirm dependency version in lockfile and installed tree.",
        "Confirm no unintended fallback to a weaker algorithm.",
      ];
    case "reissue-certificates":
      return [
        ...base,
        "Verify new certificate public-key and signature algorithms independently.",
        "Confirm old certificate is no longer presented by the endpoint.",
      ];
    case "disable-protocol-config":
      return [
        ...base,
        "Verify negotiated TLS properties on authorized probe.",
        "Confirm advertised suites no longer include the vulnerable configuration.",
      ];
    case "change-parameter-set":
      return [
        ...base,
        "Confirm actual configured parameter set (not merely library capability).",
        "Validate provider interoperability for the new parameter set.",
      ];
    case "obtain-expert-review":
      return [
        "Record independent cryptographic review outcome.",
        "Update finding status only after explicit expert disposition.",
      ];
    case "no-immediate-change":
      return [
        "Keep historical assessment.",
        "Subscribe to research updates for this finding family.",
      ];
    default:
      return base.concat(
        asset?.endpoint
          ? ["Verify negotiated endpoint properties with an authorized TLS probe."]
          : []
      );
  }
}

export function generateRecommendations(
  findings: CryptographicFinding[],
  exposures: ExposureAssessment[],
  assets: CryptographicAsset[]
): MigrationRecommendation[] {
  const byFinding = new Map(findings.map((f) => [f.id, f]));
  const byAsset = new Map(assets.map((a) => [a.assetId, a]));
  const out: MigrationRecommendation[] = [];
  const seen = new Set<string>();

  for (const exposure of exposures) {
    const finding = byFinding.get(exposure.findingId);
    if (!finding) continue;
    const asset = byAsset.get(exposure.assetId);
    const action = actionFor(finding, exposure, asset);
    const { tier, explanation } = priorityFor(finding, exposure, asset);
    const id = recId(exposure.assessmentId, action);
    if (seen.has(id)) continue;
    seen.add(id);

    out.push({
      id,
      findingId: finding.id,
      assetId: exposure.assetId,
      exposureAssessmentId: exposure.assessmentId,
      action,
      rationale: [
        `Finding: ${finding.title}.`,
        `Exposure state: ${exposure.state}.`,
        ...explanation,
        finding.synthetic ? "SYNTHETIC finding — for lab demonstration only." : "",
      ]
        .filter(Boolean)
        .join(" "),
      priority: tier,
      confidence: {
        level: exposure.confidence.level,
        rationale: [
          "Recommendation confidence tracks exposure evidence strength, not organizational urgency alone.",
          ...exposure.confidence.rationale,
        ],
      },
      prerequisites:
        action === "replace-algorithm" || action === "reissue-certificates"
          ? [
              "Identify approved alternatives for this protocol/provider.",
              "Validate interoperability in a non-production environment first.",
            ]
          : action === "obtain-expert-review"
            ? ["Engage qualified cryptographic expertise."]
            : [],
      verificationRequirements: verificationFor(action, asset),
      rollbackConsiderations: [
        "Do not auto-revert without recording post-change discovery evidence.",
        "Preserve prior certificates/configs until verification succeeds.",
      ],
      status: "open",
    });
  }

  return out.sort((a, b) => a.id.localeCompare(b.id));
}

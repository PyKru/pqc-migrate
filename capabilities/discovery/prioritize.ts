/**
 * CRI-Discovery explainable migration prioritization — SoT after
 * CRI-TRANSFORM-01-B34 leaf extract (TX-P4-DISC third reversible leaf).
 *
 * Extracted from `discovery/prioritize.ts` (compatibility re-export retained
 * at old path). Recommendations only — not a production cutover grant.
 * ADV-DISC-007: confidence remains an ordinal evidence band (via confidence
 * leaf), not a calibrated probability or risk score. Does not merge Model A/B
 * inventories (ADR 0002). Holds unchanged.
 */

import type { CryptographicAsset } from "../../discovery/types";

export interface MigrationRecommendation {
  assetId: string;
  priority: number;
  action: "investigate" | "plan-migration" | "monitor" | "no-action" | "insufficient-evidence";
  summary: string;
  observed: string[];
  evidence: string[];
  unknowns: string[];
  whyPriority: string[];
}

export function explainMigrationPriority(
  asset: CryptographicAsset,
): MigrationRecommendation {
  const observed: string[] = [];
  const evidence: string[] = [];
  const unknowns: string[] = [];
  const whyPriority: string[] = [...asset.classificationReasons];

  observed.push(`assetType=${asset.assetType}`);
  if (asset.algorithm) observed.push(`publicKeyOrPrimaryAlgorithm=${asset.algorithm}`);
  if (asset.signatureAlgorithm)
    observed.push(`certificateSignatureAlgorithm=${asset.signatureAlgorithm}`);
  if (asset.negotiatedKeyExchange)
    observed.push(`negotiatedKeyExchange=${asset.negotiatedKeyExchange}`);
  if (asset.certificatePublicKeyAlgorithm)
    observed.push(
      `certificatePublicKeyAlgorithm=${asset.certificatePublicKeyAlgorithm}`,
    );
  if (asset.negotiatedCipher)
    observed.push(`negotiatedCipher=${asset.negotiatedCipher}`);
  if (asset.protocolVersion)
    observed.push(`protocolVersion=${asset.protocolVersion}`);
  if (asset.detectionCategory)
    observed.push(`detectionCategory=${asset.detectionCategory}`);
  if (asset.metadata?.algorithmMeaning)
    observed.push(`algorithmMeaning=${asset.metadata.algorithmMeaning}`);
  if (asset.endpoint) observed.push(`endpoint=${asset.endpoint}`);
  if (asset.sourceLocation) observed.push(`sourceLocation=${asset.sourceLocation}`);

  for (const e of asset.evidence) {
    const band = e.confidenceBand ? ` band=${e.confidenceBand}` : "";
    evidence.push(
      `${e.collectorId}@${e.method} kind=${e.observationKind} conf=${e.confidence}${band} ref=${e.sourceReference}`,
    );
  }

  if (!asset.signatureAlgorithm && asset.assetType === "certificate") {
    unknowns.push("certificate signature algorithm unavailable");
  }
  if (
    asset.assetType === "tls-endpoint" &&
    !asset.negotiatedKeyExchange &&
    asset.certificatePublicKeyAlgorithm
  ) {
    unknowns.push(
      "negotiated key exchange unknown — posture may reflect certificate public key only",
    );
  }
  if (asset.observationKind === "INFERRED") {
    unknowns.push("runtime usage not confirmed");
  }
  if (
    asset.detectionCategory === "COMMENT_MATCH" ||
    asset.detectionCategory === "STRING_LITERAL_MATCH"
  ) {
    unknowns.push("match is not API usage evidence");
  }
  if (asset.conflicts?.length) {
    unknowns.push(`conflicting observations: ${asset.conflicts.join("; ")}`);
  }
  if (!asset.environment) unknowns.push("environment not specified");

  const maxConf = asset.evidence.reduce((m, e) => Math.max(m, e.confidence), 0);
  const bands = [
    ...new Set(
      asset.evidence
        .map((e) => e.confidenceBand)
        .filter((b): b is string => Boolean(b)),
    ),
  ];
  let action: MigrationRecommendation["action"] = "monitor";
  if (
    asset.detectionCategory === "COMMENT_MATCH" ||
    asset.detectionCategory === "STRING_LITERAL_MATCH" ||
    maxConf < 0.3
  ) {
    action = "insufficient-evidence";
  } else if (asset.migrationPriority >= 80) {
    action = "plan-migration";
  } else if (asset.migrationPriority >= 50) {
    action = "investigate";
  } else if (asset.quantumClassification === "NOT_APPLICABLE") {
    action = "no-action";
  }

  whyPriority.push(`observationKind=${asset.observationKind}`);
  whyPriority.push(`confidenceMax=${maxConf} (ordinal evidence band — not calibrated probability)`);
  if (bands.length) whyPriority.push(`confidenceBands=${bands.join(",")}`);
  whyPriority.push(`quantumClassification=${asset.quantumClassification}`);

  return {
    assetId: asset.assetId,
    priority: asset.migrationPriority,
    action,
    summary: `${asset.assetType} ${asset.algorithm ?? "unknown"} → ${action} (priority ${asset.migrationPriority})`,
    observed,
    evidence,
    unknowns,
    whyPriority,
  };
}

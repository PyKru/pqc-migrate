/**
 * Explainable migration prioritization (P2).
 * Separates observation → classification → confidence → priority → action.
 */
import type { CryptographicAsset } from "./types";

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
  if (asset.negotiatedCipher)
    observed.push(`negotiatedCipher=${asset.negotiatedCipher}`);
  if (asset.protocolVersion)
    observed.push(`protocolVersion=${asset.protocolVersion}`);
  if (asset.detectionCategory)
    observed.push(`detectionCategory=${asset.detectionCategory}`);
  if (asset.endpoint) observed.push(`endpoint=${asset.endpoint}`);
  if (asset.sourceLocation) observed.push(`sourceLocation=${asset.sourceLocation}`);

  for (const e of asset.evidence) {
    evidence.push(
      `${e.collectorId}@${e.method} kind=${e.observationKind} conf=${e.confidence} ref=${e.sourceReference}`,
    );
  }

  if (!asset.signatureAlgorithm && asset.assetType === "certificate") {
    unknowns.push("certificate signature algorithm unavailable");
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
  whyPriority.push(`confidenceMax=${maxConf}`);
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

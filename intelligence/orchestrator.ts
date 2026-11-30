/**
 * End-to-end intelligence pipeline (modular stages, not a monolith).
 */

import { randomUUID } from "node:crypto";
import type { CryptographicAsset } from "../discovery/types";
import type { IntelligenceRunResult, ExposureAssessment, MigrationRecommendation } from "./types";
import {
  INTELLIGENCE_PACKAGE_VERSION,
  INTELLIGENCE_SCHEMA_VERSION,
  KNOWLEDGE_BASE_VERSION,
} from "./types";
import type { ResearchSourceAdapter } from "./sources/adapter";
import { ingestResearchSources } from "./ingest";
import { normalizeDocuments } from "./normalize";
import { matchFindingsToInventory } from "./match";
import { assessExposures } from "./exposure";
import { generateRecommendations } from "./recommend";
import { applyFindingRevisions, reassessAgainstInventory } from "./reassess";
import type { ReassessmentResult } from "./reassess";

export interface IntelligenceRunOptions {
  adapters: ResearchSourceAdapter[];
  assets: CryptographicAsset[];
  /** Fixed run id for deterministic demos. */
  runId?: string;
  /** Fixed timestamps for deterministic demos. */
  startedAt?: string;
  finishedAt?: string;
  assessedAt?: string;
  synthetic?: boolean;
  priorExposures?: ExposureAssessment[];
  priorRecommendations?: MigrationRecommendation[];
  reassessmentReason?: string;
  /**
   * PASS-ADV-15 integrity checks for passive artifacts.
   * When omitted, passive-backed decisive exposure states fail closed (E2E-EXP-01).
   */
  artifactIntegrity?: import("../discovery/collectors/passive-network/types").ArtifactIntegrityCheck[];
  /** INV-CUST receipts from discovery ingest (or mintInventoryCustodyReceiptsForAssets). */
  inventoryCustodyReceipts?: import("../discovery/inventory-custody").InventoryCustodyReceipt[];
}

const LIMITATIONS = [
  "Ingestion success does not imply scientific validation of claims.",
  "Secondary reporting and news are never treated as proof of vulnerability.",
  "Assumption-level matches do not confirm practical attacks against deployments.",
  "Parameter-set applicability is evaluated independently; family-wide extrapolation is refused.",
  "Dependency capability ≠ active usage; comments/strings ≠ runtime crypto.",
  "Exposure confidence is independent of organizational priority.",
  "Recommendations are decision support only — no automatic migration or config changes.",
  "Remote authoritative sources are registered but disabled in v1; local allowlisted fixtures are used.",
  "No FIPS validation, certification, or production-readiness claims are made.",
  "Passive artifact digest match proves consistency with a recorded hash — not sensor authenticity.",
  "Decisive exposure states require INTACT integrity verification for passive evidence (E2E-EXP-01).",
];

export async function runIntelligencePipeline(
  options: IntelligenceRunOptions
): Promise<IntelligenceRunResult> {
  const startedAt = options.startedAt ?? new Date().toISOString();
  const runId = options.runId ?? randomUUID();
  const failures: IntelligenceRunResult["failures"] = [];

  const ingested = await ingestResearchSources({ adapters: options.adapters });
  for (const f of ingested.failures) {
    failures.push({ stage: f.stage, code: f.code, message: f.message });
  }

  const normalized = normalizeDocuments(ingested.documents);
  for (const s of normalized.skipped) {
    failures.push({
      stage: "normalize",
      code: "SKIPPED_DOCUMENT",
      message: `${s.documentId}: ${s.reason}`,
    });
  }

  let findings = applyFindingRevisions(normalized.findings);
  const matches = matchFindingsToInventory(findings, options.assets);
  let exposures = assessExposures(findings, matches, {
    assessedAt: options.assessedAt ?? startedAt,
    prior: options.priorExposures,
    assets: options.assets,
    artifactIntegrity: options.artifactIntegrity,
    inventoryCustodyReceipts: options.inventoryCustodyReceipts,
  });
  let recommendations = generateRecommendations(findings, exposures, options.assets);

  if (options.priorExposures && options.reassessmentReason) {
    const reassessment = reassessAgainstInventory(
      findings,
      options.assets,
      options.priorExposures,
      options.priorRecommendations ?? [],
      options.reassessmentReason,
      options.assessedAt ?? startedAt
    );
    findings = reassessment.findings;
    exposures = reassessment.exposures;
    recommendations = reassessment.recommendations;
  }

  const finishedAt = options.finishedAt ?? new Date().toISOString();
  const synthetic =
    options.synthetic === true || findings.some((f) => f.synthetic);

  return {
    kind: "pqc-migrate-cryptographic-intelligence",
    schemaVersion: INTELLIGENCE_SCHEMA_VERSION,
    packageVersion: INTELLIGENCE_PACKAGE_VERSION,
    knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
    runId,
    startedAt,
    finishedAt,
    findings,
    matches,
    exposures,
    recommendations,
    failures,
    limitations: [...LIMITATIONS],
    synthetic,
  };
}

export async function runReassessment(
  options: IntelligenceRunOptions & {
    priorExposures: ExposureAssessment[];
    priorRecommendations: MigrationRecommendation[];
    reassessmentReason: string;
  }
): Promise<{ run: IntelligenceRunResult; reassessment: ReassessmentResult }> {
  const ingested = await ingestResearchSources({ adapters: options.adapters });
  const normalized = normalizeDocuments(ingested.documents);
  const findings = applyFindingRevisions(normalized.findings);
  const reassessment = reassessAgainstInventory(
    findings,
    options.assets,
    options.priorExposures,
    options.priorRecommendations,
    options.reassessmentReason,
    options.assessedAt ?? new Date().toISOString()
  );

  const run = await runIntelligencePipeline({
    ...options,
    priorExposures: options.priorExposures,
    priorRecommendations: options.priorRecommendations,
    reassessmentReason: options.reassessmentReason,
  });

  return { run, reassessment };
}

export function summarizeImpact(run: IntelligenceRunResult): {
  findings: number;
  confirmed: number;
  potential: number;
  notAffected: number;
  unknown: number;
  expertReview: number;
  openRecommendations: number;
} {
  const count = (state: string) =>
    run.exposures.filter((e) => e.state === state).length;
  return {
    findings: run.findings.length,
    confirmed: count("CONFIRMED_AFFECTED"),
    potential: count("POTENTIALLY_AFFECTED"),
    notAffected: count("NOT_AFFECTED_BY_THIS_FINDING"),
    unknown: count("UNKNOWN"),
    expertReview: count("REQUIRES_EXPERT_REVIEW"),
    openRecommendations: run.recommendations.filter((r) => r.status === "open").length,
  };
}

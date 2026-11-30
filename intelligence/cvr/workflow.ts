/**
 * Emergency Cryptographic Vulnerability Response workflow.
 * Seven-stage spine composing existing intelligence/discovery/assurance foundations.
 */

import { randomUUID } from "node:crypto";
import type { CryptographicAsset } from "../../discovery/types";
import { ingestResearchSources } from "../ingest";
import { normalizeDocuments } from "../normalize";
import { runIntelligencePipeline } from "../orchestrator";
import { reassessAgainstInventory } from "../reassess";
import { selectTransitionStrategies } from "./strategy";
import {
  CVR_PACKAGE_VERSION,
  CVR_SCHEMA_VERSION,
  type CvrAssuranceBoundaryNotice,
  type CvrControlledMigrationIntent,
  type CvrExposureMapEntry,
  type CvrSourcePreservation,
  type CvrStageResult,
  type CvrValidationRecord,
  type EmergencyCvrOptions,
  type EmergencyCvrResult,
  type TransitionStrategyKind,
} from "./types";

const CVR_LIMITATIONS = [
  "CVR manages organizational response to a cryptographic finding; it does not prove a mathematical attack is valid.",
  "CVR does not invent proven replacement algorithms — only maps to known knowledge-base alternatives.",
  "Secondary reporting / news / CIRG formation notices are preserved but cannot confirm a break.",
  "Hybrid KEM is never a universal fix; signature findings require signature-path remediation.",
  "Controlled migration intents are decision-support only — authorize-gated, never auto-executed.",
  "INV-CUST remains IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION — not silently promoted.",
  "Broader E2E exposure-decision assurance remains VERIFIED_WITH_LIMITATIONS.",
  "No FIPS validation, certification, or production-readiness claim is made.",
];

function assuranceBoundaries(): CvrAssuranceBoundaryNotice {
  return {
    invCustStatus: "IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION",
    invCustCommits: ["6a09229", "c25e660"],
    e2eExposureVerdict: "VERIFIED_WITH_LIMITATIONS",
    notes: [
      "INV-CUST Medium DIGFORGE/REPOINT-DIG remediation awaits independent verification.",
      "Historical trust-boundary Round-1/2/3 verdicts remain intact and are not rewritten by CVR.",
      "Do not treat CVR exercise success as elevating those assurance boundaries.",
    ],
  };
}

function longLivedHint(asset: CryptographicAsset): boolean {
  const blob = `${asset.roles?.join(" ") ?? ""} ${asset.assetType} ${asset.metadata?.purpose ?? ""}`.toLowerCase();
  return /sign|cert|code-sign|firmware|archive|backup|wrap|long/.test(blob);
}

function internetFacing(asset: CryptographicAsset): boolean {
  return Boolean(asset.endpoint) || asset.assetType === "tls-endpoint";
}

function migrationStatusFor(
  kind: TransitionStrategyKind,
  exposureState: string,
): CvrControlledMigrationIntent["status"] {
  if (
    kind === "preserve-and-monitor" ||
    kind === "investigate-unknown-scope" ||
    kind === "expert-review-before-change"
  ) {
    return "blocked-uncertainty";
  }
  if (
    exposureState === "REQUIRES_EXPERT_REVIEW" ||
    exposureState === "UNKNOWN" ||
    exposureState === "NOT_AFFECTED_BY_THIS_FINDING"
  ) {
    return "blocked-uncertainty";
  }
  return "awaiting-authorization";
}

function buildMigrationIntents(
  result: EmergencyCvrResult["intelligence"],
  strategies: EmergencyCvrResult["strategies"],
): CvrControlledMigrationIntent[] {
  const byFinding = new Map(strategies.map((s) => [s.findingId, s]));
  const intents: CvrControlledMigrationIntent[] = [];
  for (const rec of result.recommendations) {
    const strategy = byFinding.get(rec.findingId);
    if (!strategy) continue;
    const exposure = result.exposures.find((e) => e.assessmentId === rec.exposureAssessmentId);
    intents.push({
      findingId: rec.findingId,
      assetId: rec.assetId,
      recommendationId: rec.id,
      strategyKind: strategy.kind,
      authorizationRequired: true,
      checkpoints: [
        "Record pre-change discovery snapshot and custody receipts where applicable.",
        "Authorize mutation explicitly (no CVR auto-execute).",
        "Execute bounded operation with durable assurance evidence.",
        "Post-change discovery + CVR reassessment before closing the incident.",
      ],
      evidenceBindings: [
        `findingId=${rec.findingId}`,
        `assetId=${rec.assetId}`,
        `recommendationId=${rec.id}`,
        exposure ? `exposureAssessmentId=${exposure.assessmentId}` : "exposureAssessmentId=missing",
      ],
      recoveryProcedures: rec.rollbackConsiderations,
      autoExecute: false,
      status: migrationStatusFor(strategy.kind, exposure?.state ?? "UNKNOWN"),
    });
  }
  return intents;
}

function executiveBrief(result: Omit<EmergencyCvrResult, "executiveBrief">): string[] {
  const lines: string[] = [];
  lines.push(`Exercise: ${result.exerciseLabel}`);
  lines.push(
    `Sources preserved: ${result.preservedSources.length}; secondary/no-claim: ${result.preservedSources.filter((s) => s.intakeDisposition === "preserved-secondary-no-claim").length}`,
  );
  lines.push(`Actionable findings after claim verification: ${result.claimVerifications.length}`);
  lines.push(
    `Exposure: confirmed=${result.exposureMap.filter((e) => e.state === "CONFIRMED_AFFECTED").length}, potential=${result.exposureMap.filter((e) => e.state === "POTENTIALLY_AFFECTED").length}, expert=${result.exposureMap.filter((e) => e.state === "REQUIRES_EXPERT_REVIEW").length}, unknown=${result.exposureMap.filter((e) => e.state === "UNKNOWN").length}, not-affected=${result.exposureMap.filter((e) => e.state === "NOT_AFFECTED_BY_THIS_FINDING").length}`,
  );
  for (const s of result.strategies) {
    lines.push(
      `Strategy[${s.findingId}]: role=${s.roleClass} kind=${s.kind} — ${s.rationale[0] ?? ""}`,
    );
  }
  lines.push(
    "Qualification: INV-CUST awaiting independent verification; E2E exposure verdict remains VERIFIED_WITH_LIMITATIONS.",
  );
  lines.push(
    "Platform role: organizational response to cryptographic discovery — not proof of attack validity.",
  );
  return lines;
}

/**
 * Run the seven-stage Emergency CVR workflow.
 */
export async function runEmergencyCvr(
  options: EmergencyCvrOptions,
): Promise<EmergencyCvrResult> {
  const startedAt = options.startedAt ?? new Date().toISOString();
  const runId = options.runId ?? randomUUID();
  const stages: CvrStageResult[] = [];
  const validation: CvrValidationRecord[] = [];

  // --- Stage 1: Intelligence intake (preserve originals even when non-actionable) ---
  const ingested = await ingestResearchSources({ adapters: options.adapters });
  const preservedSources: CvrSourcePreservation[] = ingested.documents.map((doc) => {
    const secondary =
      doc.isSecondaryReporting ||
      doc.publicationType === "news" ||
      doc.publicationType === "commentary";
    return {
      sourceId: doc.documentId,
      title: doc.title,
      publicationType: doc.publicationType,
      organizationOrAuthor: doc.organizationOrAuthor,
      urlOrPath: doc.urlOrPath || doc.documentId,
      retrievedAt: doc.retrievedAt,
      contentSha256: doc.contentSha256,
      authenticity: doc.authenticity,
      isSecondaryReporting: Boolean(doc.isSecondaryReporting) || secondary,
      intakeDisposition: secondary
        ? doc.publicationType === "commentary"
          ? "preserved-context-only"
          : "preserved-secondary-no-claim"
        : "preserved-for-claim-extraction",
      notes: secondary
        ? [
            "Preserved with timestamp and digest; cannot establish a verified cryptographic claim by itself.",
          ]
        : ["Eligible for claim extraction under intelligence normalize rules."],
    };
  });
  const normalizedPreview = normalizeDocuments(ingested.documents);
  stages.push({
    stage: "intelligence-intake",
    status: "completed",
    summary: `Ingested ${ingested.documents.length} document(s); preserved ${preservedSources.length}; skipped ${normalizedPreview.skipped.length} for claim extraction.`,
    details: preservedSources.map(
      (s) => `${s.sourceId}: ${s.intakeDisposition} (${s.publicationType})`,
    ),
  });

  // --- Stages 2–4 via intelligence pipeline (claim verify + match + exposure + recommend) ---
  const intelligence = await runIntelligencePipeline({
    adapters: options.adapters,
    assets: options.assets,
    runId: `${runId}-intel`,
    startedAt,
    assessedAt: options.assessedAt ?? startedAt,
    finishedAt: options.finishedAt,
    synthetic: options.synthetic,
    inventoryCustodyReceipts: options.inventoryCustodyReceipts,
  });

  const { claims, strategies } = selectTransitionStrategies(intelligence.findings);

  stages.push({
    stage: "cryptographic-claim-verification",
    status:
      claims.length === 0
        ? "completed_with_uncertainty"
        : claims.every((c) => c.scientificConfidence === "high" && c.attackDemonstrated)
          ? "completed"
          : "completed_with_uncertainty",
    summary:
      claims.length === 0
        ? "No actionable claims extracted (secondary/news may dominate). Scope remains uncertain."
        : `Verified ${claims.length} claim(s) with role separation; uncertainty retained where appropriate.`,
    details: claims.flatMap((c) => [
      `${c.findingId}: role=${c.roleClass} type=${c.findingType} status=${c.status} demonstrated=${c.attackDemonstrated}`,
      ...c.excludesAsConfirmedSubject,
      ...c.uncertaintyNotes.slice(0, 3),
    ]),
  });

  const byAsset = new Map(options.assets.map((a) => [a.assetId, a]));
  const exposureMap: CvrExposureMapEntry[] = intelligence.exposures.map((e) => {
    const asset = byAsset.get(e.assetId);
    const claim = claims.find((c) => c.findingId === e.findingId);
    return {
      assetId: e.assetId,
      findingId: e.findingId,
      state: e.state,
      roleClass: claim?.roleClass ?? "unknown",
      internetFacing: asset ? internetFacing(asset) : false,
      environment: asset?.environment,
      longLivedHint: asset ? longLivedHint(asset) : false,
    };
  });

  stages.push({
    stage: "enterprise-exposure-mapping",
    status: "completed",
    summary: `Mapped ${exposureMap.length} exposure row(s) across ${new Set(exposureMap.map((e) => e.assetId)).size} asset(s).`,
    details: [
      "States distinguish confirmed / potentially affected / not affected by this finding / unknown / expert review.",
      "RSA assets are not auto-implicated unless a finding targets RSA.",
    ],
  });

  // Urgency vs scientific confidence: prioritize internet-facing / long-lived in planning notes
  const urgent = exposureMap
    .filter(
      (e) =>
        (e.state === "CONFIRMED_AFFECTED" ||
          e.state === "POTENTIALLY_AFFECTED" ||
          e.state === "REQUIRES_EXPERT_REVIEW") &&
        (e.internetFacing || e.longLivedHint),
    )
    .map((e) => e.assetId);
  stages.push({
    stage: "risk-and-migration-planning",
    status: "completed_with_uncertainty",
    summary: `Generated ${intelligence.recommendations.length} recommendation(s); ${urgent.length} high-attention asset(s) by exposure×criticality (urgency ≠ scientific proof).`,
    details: [
      "Priority tiers come from recommendation engine; scientific confidence remains on findings/claims.",
      ...urgent.slice(0, 12).map((id) => `attention: ${id}`),
    ],
  });

  stages.push({
    stage: "hybrid-and-replacement-strategy",
    status: strategies.some((s) => s.roleClass === "unknown")
      ? "completed_with_uncertainty"
      : "completed",
    summary: `Selected ${strategies.length} primitive-class-aware strategy(ies); universal hybrid forbidden.`,
    details: strategies.map(
      (s) =>
        `${s.findingId}: ${s.kind} (role=${s.roleClass}); prohibitions=${s.prohibitions.length}`,
    ),
  });

  const migrationIntents = buildMigrationIntents(intelligence, strategies);
  stages.push({
    stage: "controlled-migration",
    status: migrationIntents.some((m) => m.status === "awaiting-authorization")
      ? "not_authorized"
      : "blocked",
    summary: `Emitted ${migrationIntents.length} authorize-gated migration intent(s); autoExecute=false.`,
    details: [
      "CVR never executes mutations. Use migration assurance authorizeFromRecommendation + operator authorization.",
      ...migrationIntents.slice(0, 8).map(
        (m) => `${m.assetId}: ${m.strategyKind} → ${m.status}`,
      ),
    ],
  });

  // --- Stage 7: Independent validation / reassessment ---
  const reassessed = reassessAgainstInventory(
    intelligence.findings,
    options.assets,
    intelligence.exposures,
    intelligence.recommendations,
    "CVR independent validation pass against current inventory",
    options.finishedAt ?? new Date().toISOString(),
    options.inventoryCustodyReceipts,
  );
  const finishedAt = options.finishedAt ?? new Date().toISOString();
  validation.push({
    stage: "independent-validation-and-reassessment",
    status: "completed",
    summary: `Reassessment produced ${reassessed.transitions.length} transition(s); findings=${reassessed.findings.length}.`,
    details: reassessed.transitions.slice(0, 12).map(
      (t) =>
        `${t.assetId}/${t.findingId}: ${t.fromState} → ${t.toState} (${t.reason})`,
    ),
    startedAt: finishedAt,
    finishedAt,
  });
  stages.push({
    stage: "independent-validation-and-reassessment",
    status: "completed",
    summary: validation[0]!.summary,
    details: validation[0]!.details,
  });

  const partial: Omit<EmergencyCvrResult, "executiveBrief"> = {
    kind: "pqc-migrate-emergency-cvr",
    schemaVersion: CVR_SCHEMA_VERSION,
    packageVersion: CVR_PACKAGE_VERSION,
    runId,
    startedAt,
    finishedAt,
    exerciseLabel: options.exerciseLabel,
    synthetic: options.synthetic === true || intelligence.synthetic,
    stages,
    preservedSources,
    skippedDocuments: normalizedPreview.skipped,
    claimVerifications: claims,
    exposureMap,
    strategies,
    migrationIntents,
    recommendations: intelligence.recommendations,
    intelligence: {
      ...intelligence,
      findings: reassessed.findings,
      exposures: reassessed.exposures,
      recommendations: reassessed.recommendations,
    },
    validation,
    assuranceBoundaries: assuranceBoundaries(),
    limitations: [...CVR_LIMITATIONS, ...intelligence.limitations],
  };

  return {
    ...partial,
    executiveBrief: executiveBrief(partial),
  };
}

/**
 * Phase 2 synthetic demonstration:
 * Sensational headline vs limited theoretical result on one parameter set.
 * All fixtures are fictional — not real cryptanalytic claims.
 
 *
 * SoT after CRI-TRANSFORM-01-B74 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/research/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import path from "node:path";
import { CvrCaseService } from "../service";
import { CvrCaseStore } from "../store";
import { runResearchPipeline } from "./pipeline";

export interface DemoResult {
  caseId: string;
  disclosureId: string;
  claimIds: string[];
  headlinePreservedNotAsFact: boolean;
  parameterSet: string | undefined;
  outOfScope: string[];
  outcomeCategory: string | undefined;
  expertReviewState: string | undefined;
  organizationalAlertEmitted: false;
  evidenceOk: boolean;
  summary: string[];
}

/**
 * Deterministic synthetic demo for independent reproduction.
 */
export function runSyntheticResearchDemo(options?: {
  storeRoot?: string;
  repoRoot?: string;
}): DemoResult {
  const repoRoot = path.resolve(options?.repoRoot ?? process.cwd());
  const storeRoot =
    options?.storeRoot ??
    path.join(repoRoot, ".cvr-demo-store", `phase2-${Date.now()}`);
  const store = new CvrCaseStore(storeRoot);
  const service = new CvrCaseService(store);

  const agg = service.createCase({
    label: "CVR Phase 2 synthetic PQ break headline demo (FICTIONAL)",
    synthetic: true,
    seed: "phase2-demo-case",
  });

  const result = runResearchPipeline(service, store, {
    caseId: agg.case.caseId,
    artifact: {
      artifactPath: "tests/fixtures/cvr-phase2/sensational-pq-break.json",
      sourceId: "src-cvr-synthetic",
      title: "FICTIONAL: sensational PQ break headline",
      publishedAt: "2026-01-15T00:00:00.000Z",
      sourceRevision: "v1",
      seed: "phase2-demo-disc",
    },
    repoRoot,
    assessmentSeed: "phase2-demo-ra",
    scopeSeed: "phase2-demo-scope",
  });

  const normalized = result.normalized[0];
  const assessment = result.assessments[0]?.assessment;

  const summary = [
    "FICTIONAL synthetic scenario — not a real cryptanalytic result.",
    `Ingested disclosure ${result.ingest.disclosure.disclosureId} with authenticity=${result.ingest.disclosure.authenticityAssessment}.`,
    `Extracted ${result.extract?.claims.length ?? 0} structured claim(s); headline not treated as verified fact.`,
    `Parameter set: ${normalized?.parameterSet ?? "unknown"} (isolation enforced).`,
    `Outcome category: ${normalized?.outcomeCategory ?? "n/a"}.`,
    `Out of scope: ${(normalized?.outOfScope ?? []).join(", ") || "n/a"}.`,
    `Expert review: ${assessment?.expertReviewState ?? "n/a"}.`,
    "No organizational vulnerability alert emitted.",
  ];

  return {
    caseId: agg.case.caseId,
    disclosureId: result.ingest.disclosure.disclosureId,
    claimIds: (result.extract?.claims ?? []).map((c) => c.claimId),
    headlinePreservedNotAsFact: (result.extract?.warnings ?? []).some((w) =>
      /headline/i.test(w),
    ),
    parameterSet: normalized?.parameterSet,
    outOfScope: normalized?.outOfScope ?? [],
    outcomeCategory: normalized?.outcomeCategory,
    expertReviewState: assessment?.expertReviewState,
    organizationalAlertEmitted: false,
    evidenceOk: result.evidenceVerification.ok,
    summary,
  };
}

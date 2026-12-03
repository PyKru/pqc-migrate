/**
 * Phase 3 synthetic demo — organizational matching / exposure / risk.
 * All fixtures are fictional. No org-authoritative alert is emitted.
 
 *
 * SoT after CRI-TRANSFORM-01-B73 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/exposure/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import path from "node:path";
import { CvrCaseService } from "../service";
import { CvrCaseStore } from "../store";
import { runResearchPipeline } from "../../../cvr/research/pipeline";
import { runPhase3ExposurePipeline } from "./pipeline";
import type { OrgAssetInput } from "../organizational-exposure/types";
import {
  PHASE3_AUTHORIZATION_STATUS,
  PHASE3_AUTHORIZED_TRUST_CLASS,
  PHASE3_CRI00_TRACKING,
} from "../phase-3-authorization";

export interface Phase3DemoResult {
  caseId: string;
  scopeId: string;
  matchCount: number;
  exposureStates: string[];
  priorityTiers: string[];
  blockedIntegrityTrustedAttempts: number;
  organizationalAlertAuthoritative: false;
  authorizationStatus: typeof PHASE3_AUTHORIZATION_STATUS;
  trustClass: typeof PHASE3_AUTHORIZED_TRUST_CLASS;
  cri00Tracking: typeof PHASE3_CRI00_TRACKING;
  summary: string[];
}

const LAB_ASSETS: OrgAssetInput[] = [
  {
    assetId: "lab-asset-mlkem-512-tls",
    algorithmFamily: "ML-KEM",
    parameterSet: "ML-KEM-512",
    primitive: "ML-KEM",
    protocol: "TLS",
    environment: "lab",
    criticality: "high",
    internetAccessible: true,
    dataSensitivity: "medium",
    inventoryTrust: "SYNTHETIC_FIXTURE",
    evidenceRefs: ["fixture:phase3-lab-inventory"],
  },
  {
    assetId: "lab-asset-mlkem-768-tls",
    algorithmFamily: "ML-KEM",
    parameterSet: "ML-KEM-768",
    primitive: "ML-KEM",
    protocol: "TLS",
    environment: "lab",
    criticality: "medium",
    internetAccessible: false,
    dataSensitivity: "low",
    inventoryTrust: "EXPLICITLY_UNTRUSTED",
  },
  {
    assetId: "prod-like-integrity-verified-blocked",
    algorithmFamily: "ML-KEM",
    parameterSet: "ML-KEM-512",
    inventoryTrust: "INTEGRITY_VERIFIED",
    criticality: "critical",
    internetAccessible: true,
    dataSensitivity: "high",
  },
];

/**
 * Deterministic synthetic Phase 3 demo for independent reproduction.
 */
export function runSyntheticPhase3Demo(options?: {
  storeRoot?: string;
  repoRoot?: string;
}): Phase3DemoResult {
  const repoRoot = path.resolve(options?.repoRoot ?? process.cwd());
  const storeRoot =
    options?.storeRoot ??
    path.join(repoRoot, ".cvr-demo-store", `phase3-${Date.now()}`);
  const store = new CvrCaseStore(storeRoot);
  const service = new CvrCaseService(store);

  const agg = service.createCase({
    label: "CVR Phase 3 synthetic org-exposure demo (FICTIONAL)",
    synthetic: true,
    seed: "phase3-demo-case",
  });

  const research = runResearchPipeline(service, store, {
    caseId: agg.case.caseId,
    artifact: {
      artifactPath: "tests/fixtures/cvr-phase2/sensational-pq-break.json",
      sourceId: "src-cvr-synthetic",
      title: "FICTIONAL: Phase 3 demo research artifact",
      publishedAt: "2026-01-15T00:00:00.000Z",
      sourceRevision: "v1",
      seed: "phase3-demo-disc",
    },
    repoRoot,
    assessmentSeed: "phase3-demo-ra",
    scopeSeed: "phase3-demo-scope",
  });

  const scope = research.scopes[0]?.scope;
  if (!scope) {
    throw new Error("Phase 3 demo requires a technical scope from Phase 2 pipeline");
  }

  service.transition(agg.case.caseId, "UNDER_ASSESSMENT", "phase3-demo-start");

  const pipeline = runPhase3ExposurePipeline(service, {
    caseId: agg.case.caseId,
    scopeId: scope.scopeId,
    assets: LAB_ASSETS,
    persist: true,
    advanceCaseState: true,
    assessedAt: "2026-12-02T00:00:00.000Z",
    seedPrefix: "phase3-demo",
  });

  const summary = [
    "FICTIONAL synthetic Phase 3 scenario — not a real organizational incident.",
    `Authorization=${PHASE3_AUTHORIZATION_STATUS}; trustClass=${PHASE3_AUTHORIZED_TRUST_CLASS}.`,
    `CRI-00 tracking=${PHASE3_CRI00_TRACKING} (owners unknown; ACCEPTED_RISK=0).`,
    `Matched ${pipeline.match.matches.length} lab asset(s); blocked integrity-trusted attempts=${pipeline.match.blockedIntegrityTrustedAttempts}.`,
    `Exposure states: ${pipeline.exposures.exposures.map((e) => e.exposureState).join(", ") || "none"}.`,
    `Priority tiers: ${pipeline.risks.risks.map((r) => r.priorityTier).join(", ") || "none"}.`,
    "No org-authoritative vulnerability alert emitted.",
    "NOT self-approved — Independent Reviewer required.",
  ];

  return {
    caseId: agg.case.caseId,
    scopeId: scope.scopeId,
    matchCount: pipeline.match.matches.length,
    exposureStates: pipeline.exposures.exposures.map((e) => e.exposureState),
    priorityTiers: pipeline.risks.risks.map((r) => r.priorityTier),
    blockedIntegrityTrustedAttempts:
      pipeline.match.blockedIntegrityTrustedAttempts,
    organizationalAlertAuthoritative: false,
    authorizationStatus: PHASE3_AUTHORIZATION_STATUS,
    trustClass: PHASE3_AUTHORIZED_TRUST_CLASS,
    cri00Tracking: PHASE3_CRI00_TRACKING,
    summary,
  };
}

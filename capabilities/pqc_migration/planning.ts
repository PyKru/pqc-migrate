/**
 * CRI-PQM migration planning — SoT after
 * CRI-TRANSFORM-01-B46 leaf extract (TX-P5-PQM fourth reversible leaf).
 *
 * Extracted from `migration/planning/index.ts` (compatibility re-export retained
 * at old path). Produces MigrationPlan only — never executes wraps or cutover;
 * hybrid is transition-only; Wave D never auto-replaces certs; urgency rewrap
 * does not un-leak past harvests. Uses classifyRsaUsage for classification
 * only — does not re-export execution/cutover APIs. Planning ≠ execution ≠
 * cutover. Holds unchanged.
 */

import type { AssessmentReport, RiskPosture } from "./assessment";
import type { DiscoveryReport } from "../../migration/discovery";
import type { MigrationPhase } from "../../core/policy-engine";
import {
  PURE_PQ_CUTOVER_WAVES,
  PURE_PQ_DESTINATION,
  listClassicalDependencies,
  purePqEndStateSummary,
  recommendedBridgePhase,
  type ClassicalDependencySummary,
  type CutoverWave,
  type PurePqDestinationProfile,
} from "./destination-profile";
import {
  buildHistoricalRsaPlaybook,
  type HistoricalRsaPlaybook,
} from "./historical-playbook";
import { classifyRsaUsage } from "../../migration/execution/direct-rsa";

export interface MigrationPlan {
  createdAt: string;
  recommendedPhase: MigrationPhase;
  /** Pure-PQ end state (Wave 2). */
  destinationProfile: PurePqDestinationProfile;
  purePqEndState: string;
  /** Hybrid is transition-only toward this end state. */
  hybridRole: "transition-only";
  cutoverWaves: CutoverWave[];
  classicalDependencies: ClassicalDependencySummary[];
  sequence: Array<{ dependencyId: string; step: number; action: string }>;
  checkpoints: string[];
  notes: string[];
  historicalPlaybook?: HistoricalRsaPlaybook;
}

export interface PlanOptions {
  riskPosture?: RiskPosture;
  includeHistoricalPlaybook?: boolean;
}

function actionForAsset(
  algorithm: string,
  purpose: string,
  path: string,
): string {
  const classified = classifyRsaUsage({
    purpose:
      purpose === "code-signing" || purpose === "api-authentication"
        ? "digital-signature"
        : purpose === "tls" || purpose === "ca-infrastructure"
          ? "certificate-auth"
          : purpose,
    hasNestedSymmetric:
      purpose === "key-transport" ||
      purpose === "backup-encryption" ||
      purpose === "database-encryption" ||
      purpose === "data-encryption" ||
      /backup|historical|archive|wrap|envelope/i.test(path),
  });

  if (classified.classification === "key-transport-envelope") {
    return `Wave A: hybrid rewrap ${algorithm} (${purpose}) toward ${PURE_PQ_DESTINATION.kem}; retain legacy blob`;
  }
  if (classified.classification === "direct-data-encryption") {
    return `Authorized decrypt-once + re-encrypt ${algorithm}; ML-KEM alone cannot open historical RSA ciphertext`;
  }
  if (classified.classification === "digital-signature") {
    return `Wave B: dual-sign with ${PURE_PQ_DESTINATION.signature} for ${algorithm} (${purpose}); SLH-DSA remains evaluation-only`;
  }
  return `Wave D: certificate/TLS sequencing for ${algorithm} — never auto-replace production certs`;
}

export function planFromAssessment(
  discovery: DiscoveryReport,
  assessment: AssessmentReport,
  options: PlanOptions = {},
): MigrationPlan {
  const posture = options.riskPosture ?? assessment.riskPosture ?? "baseline";
  const classicalDependencies = listClassicalDependencies(discovery);

  const sequence = assessment.assets.slice(0, 20).map((asset, index) => {
    const dep = discovery.dependencies.find((d) => d.id === asset.dependencyId);
    return {
      dependencyId: asset.dependencyId,
      step: index + 1,
      action: actionForAsset(
        dep?.algorithm ?? "crypto",
        dep?.purpose ?? "unknown",
        dep?.sourcePath ?? "",
      ),
    };
  });

  const plan: MigrationPlan = {
    createdAt: new Date().toISOString(),
    recommendedPhase: recommendedBridgePhase(posture),
    destinationProfile: PURE_PQ_DESTINATION,
    purePqEndState: purePqEndStateSummary(),
    hybridRole: "transition-only",
    cutoverWaves: PURE_PQ_CUTOVER_WAVES,
    classicalDependencies,
    sequence,
    checkpoints: [
      "Discovery complete (read-only)",
      "Compatibility report reviewed",
      "Pilot hybrid-dual writes validated (Wave A bridge)",
      "Legacy re-wrap authorized and dual-path proven; retain original blobs",
      "Dual-sign pilots validated (Wave B)",
      "Classical retired from new writes (Wave C) only after consumers ready",
      "Cert/PKI cutover (Wave D) is manual — never auto-replace production certs",
      "PQ-only only after RSA-only consumers cleared and authorized",
    ],
    notes: [
      `Pure-PQ destination: ${purePqEndStateSummary()}.`,
      `${classicalDependencies.length} classical-dependent asset(s) remain relative to the destination.`,
      "Do not invalidate or auto-replace certificates.",
      "Signature migration does not protect historical ciphertext.",
      "Urgency rewrap reduces future exposure; it does not un-leak past harvests.",
      assessment.disclaimer,
      assessment.postureBanner,
    ],
  };

  if (options.includeHistoricalPlaybook !== false) {
    plan.historicalPlaybook = buildHistoricalRsaPlaybook(discovery);
  }

  return plan;
}

export {
  PURE_PQ_DESTINATION,
  PURE_PQ_CUTOVER_WAVES,
  listClassicalDependencies,
  purePqEndStateSummary,
} from "./destination-profile";
export type {
  PurePqDestinationProfile,
  CutoverWave,
  ClassicalDependencySummary,
} from "./destination-profile";
export {
  buildHistoricalRsaPlaybook,
  BREAK_GLASS_CHECKLIST,
  HISTORICAL_HONESTY,
} from "./historical-playbook";
export type {
  HistoricalRsaPlaybook,
  ClassifiedRsaFinding,
  BreakGlassChecklistItem,
} from "./historical-playbook";

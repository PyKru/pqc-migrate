/**
 * CRI-DISCOVERY-REASSESS-01 — local Discovery reassessment cycle (R7 slice ops).
 *
 * One-shot local reassess: Discovery → Plan (+ optional RI). Never emits
 * CONTINUOUS_INGESTION_READY. Not continuous ingest daemon / not prod scale.
 */
import { CONTINUOUS_INGESTION_READY_FORBIDDEN } from "../ri/ingest-scale-authorization-gate";
import type { DiscoveryRunResult } from "./types";
import {
  assessAndPlanFromDiscoveryInventory,
  type DiscoveryPlanGoldenPathOptions,
  type DiscoveryPlanGoldenPathResult,
} from "./discovery-plan-bridge";
import {
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  assertDiscoveryRiBindingHonesty,
  bindDiscoveryInventoryToRiApplicability,
  type DiscoveryRiBindingResult,
} from "./discovery-ri-bridge";

export const CRI_DISCOVERY_REASSESS_ID = "CRI-DISCOVERY-REASSESS-01" as const;

export const DISCOVERY_REASSESS_BANNERS = {
  cadence:
    "Local reassessment cycle only. Not continuous ingestion. Not production scale.",
  readyForbidden: `Forbidden readiness token: ${CONTINUOUS_INGESTION_READY_FORBIDDEN} — never claimed by this surface.`,
} as const;

export type DiscoveryReassessOptions = {
  rootPath: string;
  riskPosture?: DiscoveryPlanGoldenPathOptions["riskPosture"];
  includeRi?: boolean;
  /** Exact YES required when includeRi attaches risk feed. */
  authorizeRiskAnnotationFeed?: string;
  repoRoot?: string;
  storeRoot?: string;
  scannedAt?: string;
};

export type DiscoveryReassessResult = {
  reassessId: typeof CRI_DISCOVERY_REASSESS_ID;
  reassessmentImpliesIngestionReady: false;
  continuousIngestionReady: false;
  readinessClaim: null;
  organizationalConfirmed: false;
  mergesDualInventory: false;
  planningImpliesExecution: false;
  honestyBanners: string[];
  limitations: string[];
  forbiddenReadinessToken: typeof CONTINUOUS_INGESTION_READY_FORBIDDEN;
  goldenPath: DiscoveryPlanGoldenPathResult;
  riBinding: DiscoveryRiBindingResult | null;
  inventoryAssetCount: number;
  planWaveCount: number;
  correlatedAssetIds: string[];
};

export function reassessDiscoveryInventory(
  inventory: DiscoveryRunResult,
  options: DiscoveryReassessOptions,
): DiscoveryReassessResult {
  const goldenPath = assessAndPlanFromDiscoveryInventory(inventory, {
    rootPath: options.rootPath,
    scannedAt: options.scannedAt,
    riskPosture: options.riskPosture,
  });

  let riBinding: DiscoveryRiBindingResult | null = null;
  if (options.includeRi) {
    if (!options.repoRoot || !options.storeRoot) {
      throw new Error(
        "includeRi requires repoRoot and storeRoot for local RI binding",
      );
    }
    riBinding = bindDiscoveryInventoryToRiApplicability(inventory, {
      rootPath: options.rootPath,
      repoRoot: options.repoRoot,
      storeRoot: options.storeRoot,
      riskPosture: options.riskPosture,
      authorizeRiskAnnotationFeed: options.authorizeRiskAnnotationFeed,
      scannedAt: options.scannedAt,
    });
    assertDiscoveryRiBindingHonesty(riBinding);
  }

  const result: DiscoveryReassessResult = {
    reassessId: CRI_DISCOVERY_REASSESS_ID,
    reassessmentImpliesIngestionReady: false,
    continuousIngestionReady: false,
    readinessClaim: null,
    organizationalConfirmed: false,
    mergesDualInventory: false,
    planningImpliesExecution: false,
    honestyBanners: [
      DISCOVERY_REASSESS_BANNERS.cadence,
      DISCOVERY_REASSESS_BANNERS.readyForbidden,
    ],
    limitations: [
      "Local/offline Discovery reassessment cycle only",
      "Does not start a continuous ingest daemon or remote adapter",
      "Does not emit CONTINUOUS_INGESTION_READY",
      "Planning ≠ execution; ADR 0002 non-merge preserved",
      "Not org CONFIRMED; not production scale",
    ],
    forbiddenReadinessToken: CONTINUOUS_INGESTION_READY_FORBIDDEN,
    goldenPath,
    riBinding,
    inventoryAssetCount: inventory.assets.length,
    planWaveCount: goldenPath.plan.sequence.length,
    correlatedAssetIds: [...goldenPath.correlatedAssetIds],
  };

  assertDiscoveryReassessHonesty(result);
  return result;
}

export function assertDiscoveryReassessHonesty(
  result: DiscoveryReassessResult,
): void {
  if (result.reassessmentImpliesIngestionReady !== false) {
    throw new Error("reassess must set reassessmentImpliesIngestionReady: false");
  }
  if (result.continuousIngestionReady !== false) {
    throw new Error("reassess must never claim continuousIngestionReady");
  }
  if (result.readinessClaim !== null) {
    throw new Error("reassess must keep readinessClaim: null");
  }
  if (result.organizationalConfirmed !== false) {
    throw new Error("reassess must never claim organizationalConfirmed");
  }
  if (result.mergesDualInventory !== false) {
    throw new Error("reassess must set mergesDualInventory: false");
  }
  if (result.planningImpliesExecution !== false) {
    throw new Error("reassess must set planningImpliesExecution: false");
  }
  if (result.forbiddenReadinessToken !== CONTINUOUS_INGESTION_READY_FORBIDDEN) {
    throw new Error("reassess must pin forbidden readiness token constant");
  }
  const blob = JSON.stringify(result);
  if (/"continuousIngestionReady"\s*:\s*true/.test(blob)) {
    throw new Error("reassess payload invented continuousIngestionReady:true");
  }
  if (/"readinessClaim"\s*:\s*"CONTINUOUS_INGESTION_READY"/.test(blob)) {
    throw new Error("reassess payload invented CONTINUOUS_INGESTION_READY claim");
  }
  if (result.riBinding) {
    assertDiscoveryRiBindingHonesty(result.riBinding);
  }
}

export { AUTHORIZE_RI_RISK_ANNOTATION_FEED, CONTINUOUS_INGESTION_READY_FORBIDDEN };

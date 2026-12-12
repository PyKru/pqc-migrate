/**
 * R9/R7 dashboard honesty helpers — map plan/RI/reassess HTTP surfaces into Control Center panels.
 * Local fixture UX only; no remotes; no READY/CONFIRMED invent.
 */
import { AUTHORIZE_RI_RISK_ANNOTATION_FEED } from "../../discovery";

export const DISCOVERY_HONESTY_DASHBOARD_ID =
  "CRI-DISCOVERY-HONESTY-DASHBOARD-01" as const;

/** Default local fixture for R1/R2 honesty surfaces (matches API defaults). */
export const DISCOVERY_HONESTY_DASHBOARD_PATH = "examples/discovery-lab" as const;

export type DiscoveryHonestyPlanPanel = {
  surface: "discovery-plan";
  honestyBanners: string[];
  limitations: string[];
  goldenPathId: string;
  mergesDualInventory: boolean;
  planningImpliesExecution: boolean;
  assetCount: number;
  correlatedAssetCount: number;
  planWaveCount: number;
  riskPosture: string;
  organizationScore: number;
};

export type DiscoveryHonestyRiPanel = {
  surface: "discovery-ri";
  honestyBanners: string[];
  limitations: string[];
  bindingId: string;
  assetCount: number;
  determinationCount: number;
  sourceTrustClass: string;
  riskFeedAuthorized: boolean;
  /** Display-only; true when assessmentWithRiFeed payload present. */
  riFeedAttached: boolean;
  /** Disclaimer snippet from assessmentWithRiFeed when attached. */
  riFeedDisclaimer: string | null;
  promotesToConfirmed: boolean;
  continuousIngestionReady: boolean;
  organizationalConfirmed: boolean;
  readinessClaim: string | null;
  goldenPathId: string | null;
};

export type DiscoveryHonestyReassessPanel = {
  surface: "discovery-reassess";
  honestyBanners: string[];
  limitations: string[];
  reassessId: string;
  goldenPathId: string;
  assetCount: number;
  correlatedAssetCount: number;
  planWaveCount: number;
  includeRi: boolean;
  riBindingId: string | null;
  riskFeedAuthorized: boolean;
  /** L-FEED-BODY: display-only; true when assessmentWithRiFeed payload present. */
  riFeedAttached: boolean;
  /** Disclaimer snippet from assessmentWithRiFeed when attached; never invents READY. */
  riFeedDisclaimer: string | null;
  continuousIngestionReady: boolean;
  reassessmentImpliesIngestionReady: boolean;
  organizationalConfirmed: boolean;
  readinessClaim: string | null;
  mergesDualInventory: boolean;
  planningImpliesExecution: boolean;
  forbiddenReadinessToken: string;
};

export type DiscoveryPlanApiResponse = {
  surface?: string;
  honestyBanners?: string[];
  limitations?: string[];
  goldenPathId?: string;
  mergesDualInventory?: boolean;
  planningImpliesExecution?: boolean;
  inventoryAssetCount?: number;
  correlatedAssetIds?: string[];
  planWaveCount?: number;
  riskPosture?: string;
  assessmentOrganizationScore?: number;
};

export type DiscoveryRiApiResponse = {
  surface?: string;
  honestyBanners?: string[];
  limitations?: string[];
  bindingId?: string;
  inventoryAssetCount?: number;
  determinationCount?: number;
  sourceTrustClass?: string;
  riskFeedAuthorized?: boolean;
  assessmentWithRiFeed?: {
    disclaimer?: string;
    [key: string]: unknown;
  } | null;
  promotesToConfirmed?: boolean;
  continuousIngestionReady?: boolean;
  organizationalConfirmed?: boolean;
  readinessClaim?: string | null;
  goldenPathId?: string | null;
};

export type DiscoveryReassessApiResponse = {
  surface?: string;
  honestyBanners?: string[];
  limitations?: string[];
  reassessId?: string;
  goldenPathId?: string;
  inventoryAssetCount?: number;
  correlatedAssetIds?: string[];
  planWaveCount?: number;
  includeRi?: boolean;
  riBindingId?: string | null;
  riskFeedAuthorized?: boolean;
  /** L-FEED-BODY parity with RI HTTP — display-only AssessmentReport or null. */
  assessmentWithRiFeed?: {
    disclaimer?: string;
    [key: string]: unknown;
  } | null;
  continuousIngestionReady?: boolean;
  reassessmentImpliesIngestionReady?: boolean;
  organizationalConfirmed?: boolean;
  readinessClaim?: string | null;
  mergesDualInventory?: boolean;
  planningImpliesExecution?: boolean;
  forbiddenReadinessToken?: string;
};

export function buildDiscoveryPlanRequestBody(options?: {
  path?: string;
  posture?: string;
}): { path: string; posture: string } {
  return {
    path: options?.path ?? DISCOVERY_HONESTY_DASHBOARD_PATH,
    posture: options?.posture ?? "baseline",
  };
}

export function buildDiscoveryRiRequestBody(options?: {
  path?: string;
  posture?: string;
  authorizeRiFeed?: string;
}): {
  path: string;
  posture: string;
  authorizeRiFeed?: string;
} {
  const body: {
    path: string;
    posture: string;
    authorizeRiFeed?: string;
  } = {
    path: options?.path ?? DISCOVERY_HONESTY_DASHBOARD_PATH,
    posture: options?.posture ?? "baseline",
  };
  // L-CC-BUILDER-SOFT-PASSTHRU: emit token only for exact YES (API remains SoT gate).
  if (options?.authorizeRiFeed === AUTHORIZE_RI_RISK_ANNOTATION_FEED) {
    body.authorizeRiFeed = AUTHORIZE_RI_RISK_ANNOTATION_FEED;
  }
  return body;
}

export function buildDiscoveryReassessRequestBody(options?: {
  path?: string;
  posture?: string;
  includeRi?: boolean;
  authorizeRiFeed?: string;
}): {
  path: string;
  posture: string;
  includeRi: boolean;
  authorizeRiFeed?: string;
} {
  const body: {
    path: string;
    posture: string;
    includeRi: boolean;
    authorizeRiFeed?: string;
  } = {
    path: options?.path ?? DISCOVERY_HONESTY_DASHBOARD_PATH,
    posture: options?.posture ?? "baseline",
    includeRi: options?.includeRi === true,
  };
  // L-CC-BUILDER-SOFT-PASSTHRU: emit token only for exact YES (API remains SoT gate).
  if (options?.authorizeRiFeed === AUTHORIZE_RI_RISK_ANNOTATION_FEED) {
    body.authorizeRiFeed = AUTHORIZE_RI_RISK_ANNOTATION_FEED;
  }
  return body;
}

export function summarizeDiscoveryPlanResponse(
  data: DiscoveryPlanApiResponse,
): DiscoveryHonestyPlanPanel {
  return {
    surface: "discovery-plan",
    honestyBanners: [...(data.honestyBanners ?? [])],
    limitations: [...(data.limitations ?? [])],
    goldenPathId: String(data.goldenPathId ?? ""),
    mergesDualInventory: data.mergesDualInventory === true,
    planningImpliesExecution: data.planningImpliesExecution === true,
    assetCount: Number(data.inventoryAssetCount ?? 0),
    correlatedAssetCount: Array.isArray(data.correlatedAssetIds)
      ? data.correlatedAssetIds.length
      : 0,
    planWaveCount: Number(data.planWaveCount ?? 0),
    riskPosture: String(data.riskPosture ?? "baseline"),
    organizationScore: Number(data.assessmentOrganizationScore ?? 0),
  };
}

export function summarizeDiscoveryRiResponse(
  data: DiscoveryRiApiResponse,
): DiscoveryHonestyRiPanel {
  const feed = data.assessmentWithRiFeed ?? null;
  const riFeedAttached = feed != null && typeof feed === "object";
  const riFeedDisclaimer =
    riFeedAttached && typeof feed.disclaimer === "string"
      ? feed.disclaimer
      : null;
  return {
    surface: "discovery-ri",
    honestyBanners: [...(data.honestyBanners ?? [])],
    limitations: [...(data.limitations ?? [])],
    bindingId: String(data.bindingId ?? ""),
    assetCount: Number(data.inventoryAssetCount ?? 0),
    determinationCount: Number(data.determinationCount ?? 0),
    sourceTrustClass: String(data.sourceTrustClass ?? "QUARANTINED"),
    riskFeedAuthorized: data.riskFeedAuthorized === true,
    riFeedAttached,
    riFeedDisclaimer,
    promotesToConfirmed: data.promotesToConfirmed === true,
    continuousIngestionReady: data.continuousIngestionReady === true,
    organizationalConfirmed: data.organizationalConfirmed === true,
    readinessClaim:
      data.readinessClaim === undefined ? null : data.readinessClaim,
    goldenPathId: data.goldenPathId ?? null,
  };
}

export function summarizeDiscoveryReassessResponse(
  data: DiscoveryReassessApiResponse,
): DiscoveryHonestyReassessPanel {
  const feed = data.assessmentWithRiFeed ?? null;
  const riFeedAttached = feed != null && typeof feed === "object";
  const riFeedDisclaimer =
    riFeedAttached && typeof feed.disclaimer === "string"
      ? feed.disclaimer
      : null;
  return {
    surface: "discovery-reassess",
    honestyBanners: [...(data.honestyBanners ?? [])],
    limitations: [...(data.limitations ?? [])],
    reassessId: String(data.reassessId ?? ""),
    goldenPathId: String(data.goldenPathId ?? ""),
    assetCount: Number(data.inventoryAssetCount ?? 0),
    correlatedAssetCount: Array.isArray(data.correlatedAssetIds)
      ? data.correlatedAssetIds.length
      : 0,
    planWaveCount: Number(data.planWaveCount ?? 0),
    includeRi: data.includeRi === true,
    riBindingId: data.riBindingId ?? null,
    riskFeedAuthorized: data.riskFeedAuthorized === true,
    riFeedAttached,
    riFeedDisclaimer,
    continuousIngestionReady: data.continuousIngestionReady === true,
    reassessmentImpliesIngestionReady:
      data.reassessmentImpliesIngestionReady === true,
    organizationalConfirmed: data.organizationalConfirmed === true,
    readinessClaim:
      data.readinessClaim === undefined ? null : data.readinessClaim,
    mergesDualInventory: data.mergesDualInventory === true,
    planningImpliesExecution: data.planningImpliesExecution === true,
    forbiddenReadinessToken: String(
      data.forbiddenReadinessToken ?? "CONTINUOUS_INGESTION_READY",
    ),
  };
}

/** Fail-closed: honesty panel must never imply READY / org CONFIRMED. */
export function assertDiscoveryHonestyPanelSafe(
  panel:
    | DiscoveryHonestyPlanPanel
    | DiscoveryHonestyRiPanel
    | DiscoveryHonestyReassessPanel,
): void {
  if (panel.surface === "discovery-plan") {
    if (panel.mergesDualInventory || panel.planningImpliesExecution) {
      throw new Error(
        "Honesty panel invent: planning must not merge inventories or imply execution",
      );
    }
    return;
  }
  if (panel.surface === "discovery-reassess") {
    if (
      panel.continuousIngestionReady ||
      panel.reassessmentImpliesIngestionReady ||
      panel.organizationalConfirmed ||
      panel.readinessClaim != null ||
      panel.mergesDualInventory ||
      panel.planningImpliesExecution
    ) {
      throw new Error(
        "Honesty panel invent: reassess must not claim READY/CONFIRMED/execution",
      );
    }
    // L-CC-FEED-AUTH-DESYNC: feed attached requires exact-YES authorization.
    if (panel.riFeedAttached && !panel.riskFeedAuthorized) {
      throw new Error(
        "Honesty panel invent: reassess riFeedAttached requires riskFeedAuthorized",
      );
    }
    return;
  }
  if (
    panel.promotesToConfirmed ||
    panel.continuousIngestionReady ||
    panel.organizationalConfirmed ||
    panel.readinessClaim != null
  ) {
    throw new Error(
      "Honesty panel invent: RI surface must not promote CONFIRMED/READY",
    );
  }
  // L-CC-FEED-AUTH-DESYNC: RI feed attached requires exact-YES authorization.
  if (panel.riFeedAttached && !panel.riskFeedAuthorized) {
    throw new Error(
      "Honesty panel invent: RI riFeedAttached requires riskFeedAuthorized",
    );
  }
}

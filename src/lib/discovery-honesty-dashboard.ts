/**
 * R9 dashboard honesty helpers — map plan/RI HTTP surfaces into Control Center panels.
 * Local fixture UX only; no remotes; no READY/CONFIRMED invent.
 */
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
  promotesToConfirmed: boolean;
  continuousIngestionReady: boolean;
  organizationalConfirmed: boolean;
  readinessClaim: string | null;
  goldenPathId: string | null;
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
  promotesToConfirmed?: boolean;
  continuousIngestionReady?: boolean;
  organizationalConfirmed?: boolean;
  readinessClaim?: string | null;
  goldenPathId?: string | null;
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
  if (options?.authorizeRiFeed !== undefined) {
    body.authorizeRiFeed = options.authorizeRiFeed;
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
  return {
    surface: "discovery-ri",
    honestyBanners: [...(data.honestyBanners ?? [])],
    limitations: [...(data.limitations ?? [])],
    bindingId: String(data.bindingId ?? ""),
    assetCount: Number(data.inventoryAssetCount ?? 0),
    determinationCount: Number(data.determinationCount ?? 0),
    sourceTrustClass: String(data.sourceTrustClass ?? "QUARANTINED"),
    riskFeedAuthorized: data.riskFeedAuthorized === true,
    promotesToConfirmed: data.promotesToConfirmed === true,
    continuousIngestionReady: data.continuousIngestionReady === true,
    organizationalConfirmed: data.organizationalConfirmed === true,
    readinessClaim:
      data.readinessClaim === undefined ? null : data.readinessClaim,
    goldenPathId: data.goldenPathId ?? null,
  };
}

/** Fail-closed: honesty panel must never imply READY / org CONFIRMED. */
export function assertDiscoveryHonestyPanelSafe(
  panel: DiscoveryHonestyPlanPanel | DiscoveryHonestyRiPanel,
): void {
  if (panel.surface === "discovery-plan") {
    if (panel.mergesDualInventory || panel.planningImpliesExecution) {
      throw new Error(
        "Honesty panel invent: planning must not merge inventories or imply execution",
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
}

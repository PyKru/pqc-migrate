/**
 * R9/R7 dashboard honesty helpers — map plan/RI/reassess HTTP surfaces into Control Center panels.
 * Local fixture UX only; no remotes; no READY/CONFIRMED invent.
 */
/**
 * Client-safe mirror of capabilities/discovery AUTHORIZE_RI_RISK_ANNOTATION_FEED.
 * Do not import from `discovery` here — Control Center is `"use client"` and would
 * pull Node builtins (node:fs) into the browser Turbopack graph.
 */
export const AUTHORIZE_RI_RISK_ANNOTATION_FEED = "YES" as const;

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

/**
 * L-DISC-PANEL-BANNER-UNCHECKED: claim-local invent for banner/disclaimer/limitation text.
 * Occurrence-local `not` / `never` / `≠` / `do not` clear READY/CONFIRMED/execution invent.
 * Also clears tokens inside a nearby `do not declare …` denial list (honest RI disclaimer).
 */
function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const beforeNear = note.slice(Math.max(0, matchIndex - 48), matchIndex);
  if (
    /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|do\s+not\s+|not-|(?:≠|!=)\s*)$/i.test(
      beforeNear,
    )
  ) {
    return true;
  }
  const beforeWide = note.slice(Math.max(0, matchIndex - 160), matchIndex);
  return /\bdo\s+not\s+declare\b[\s\S]*$/i.test(beforeWide);
}

function hasUnnegatedInventMatch(note: string, pattern: RegExp): boolean {
  // Walk successive matches without `new RegExp(pattern.source)` (Semgrep
  // detect-non-literal-regexp). Callers pass compile-time literal patterns.
  let searchFrom = 0;
  while (searchFrom <= note.length) {
    const slice = note.slice(searchFrom);
    const match = slice.match(pattern);
    if (!match || match.index === undefined) return false;
    const absIndex = searchFrom + match.index;
    if (!matchLocallyNegated(note, absIndex)) return true;
    searchFrom = absIndex + Math.max(match[0].length, 1);
  }
  return false;
}

/** True when panel free-text invents READY / CONFIRMED / execution / live K8s / runtime. */
export function noteClaimsDiscoveryPanelInvent(note: string): boolean {
  if (
    hasUnnegatedInventMatch(note, /\bCONTINUOUS_INGESTION_READY\b/i) ||
    hasUnnegatedInventMatch(note, /\borg(?:anizational)?\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\bpromotes?\s+to\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Pp]lanning\s+(?:equals|implies)\s+execution\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+(?:Model\s+A\/B\s+)?(?:dual\s+)?inventor(?:y|ies)\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\b[Ll]ive\s+Kubernetes\s+API\b/i) ||
    hasUnnegatedInventMatch(note, /\bnegotiated\s+handshake\s+observed\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bruntime\s+cryptographic\s+use\s+confirmed\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bDIRECTLY_OBSERVED\s+runtime\s+use\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bproduction\s+orchestration\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\breassessment\s+implies\s+continuous\s+ingestion\s+ready\b/i,
    ) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-1: prose READY/CONFIRMED paraphrases.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+is\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bCONFIRMED\s+by\s+org\b/i) ||
    hasUnnegatedInventMatch(note, /\borganizationally\s+CONFIRMED\b/i) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-2: continuous ingestion ready (now).
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+ready(?:\s+now)?\b/i,
    ) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-3: continuous ingestion readiness now.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+now\b/i,
    ) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-4: readiness already · readiness is now.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+already\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+is\s+now\b/i,
    ) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-5: readiness remains/still/forever/confirmed.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+(?:remains|still|forever|confirmed)\b/i,
    ) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-6: becomes/stays/must be/proves/will be/got confirmed.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+(?:becomes|stays|must\s+be|proves|will\s+be|got)\s+confirmed\b/i,
    ) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-7: turns into/will remain/is sure to be/has become/shall be confirmed.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+(?:turns\s+into|will\s+remain|is\s+sure\s+to\s+be|has\s+become|shall\s+be)\s+confirmed\b/i,
    ) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-8: ends up/proves to be/will stay/is bound to be confirmed.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|is\s+bound\s+to\s+be)\s+confirmed\b/i,
    ) ||
    // L-DISC-PANEL-VOCAB-NEARMISS-9: comes out/turns out/finishes as/shall stay confirmed.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+confirmed\b/i,
    )
  ) {
    return true;
  }
  return false;
}

function assertPanelTextHonest(
  texts: Array<string | null | undefined>,
): void {
  for (const text of texts) {
    if (!text) continue;
    if (noteClaimsDiscoveryPanelInvent(text)) {
      throw new Error(`Honesty panel invent text: ${text}`);
    }
  }
}

/** Fail-closed: honesty panel must never imply READY / org CONFIRMED. */
export function assertDiscoveryHonestyPanelSafe(
  panel:
    | DiscoveryHonestyPlanPanel
    | DiscoveryHonestyRiPanel
    | DiscoveryHonestyReassessPanel,
): void {
  // L-DISC-PANEL-BANNER-UNCHECKED · L-DISC-PANEL-DISCLAIMER-INVENT ·
  // L-DISC-PANEL-LIMITATION-INVENT — scan free-text alongside boolean locks.
  assertPanelTextHonest([
    ...panel.honestyBanners,
    ...panel.limitations,
    "riFeedDisclaimer" in panel ? panel.riFeedDisclaimer : null,
  ]);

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

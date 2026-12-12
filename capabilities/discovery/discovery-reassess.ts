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

/** Occurrence-local invent negation for reassess free-text. */
function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const beforeNear = note.slice(Math.max(0, matchIndex - 64), matchIndex);
  if (
    /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|do(?:es)?\s+not\s+|not-|(?:≠|!=)\s*)(?:[\w/-]+\s+){0,4}$/i.test(
      beforeNear,
    )
  ) {
    return true;
  }
  const beforeWide = note.slice(Math.max(0, matchIndex - 160), matchIndex);
  if (/\bdo\s+not\s+declare\b[\s\S]*$/i.test(beforeWide)) {
    return true;
  }
  const after = note.slice(matchIndex, matchIndex + 96);
  return /\b(?:—|-)?\s*never\s+claimed\b/i.test(after);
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

/**
 * L-REASSESS-INVENT-SOT / L-REASSESS-VOCAB-INVENT-01 — free-text READY/CONFIRMED invent.
 */
export function noteClaimsDiscoveryReassessInvent(note: string): boolean {
  return (
    hasUnnegatedInventMatch(note, /\bCONTINUOUS_INGESTION_READY\b/i) ||
    hasUnnegatedInventMatch(note, /\borg(?:anizational)?\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\bpromotes?\s+to\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Pp]lanning\s+(?:equals|implies|=|means)\s+execution\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+(?:Model\s+A\/B\s+)?(?:dual\s+)?inventor(?:y|ies)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:is\s+)?ready(?:\s+now)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\breassessment\s+implies\s+continuous\s+ingestion\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\blive\s+estate\s+(?:is\s+)?complete\b/i) ||
    hasUnnegatedInventMatch(note, /\bproduction\s+scale\s+complete\b/i) ||
    // L-REASSESS-VOCAB-INVENT-02: CYCLE-041 residual Model A and/& B merge.
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s*(?:&|and)\s*B\s+inventor(?:y|ies)\b/i,
    ) ||
    // L-REASSESS-VOCAB-INVENT-03: org is CONFIRMED.
    hasUnnegatedInventMatch(note, /\borg\s+is\s+CONFIRMED\b/i) ||
    // L-REASSESS-VOCAB-INVENT-04: shall/will be · organization is · equals/got.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:shall|will)\s+be\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\borganization\s+is\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\borg\s+(?:equals|got)\s+CONFIRMED\b/i) ||
    // L-REASSESS-VOCAB-INVENT-05: remains/must/should/already is · organization will · has been.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:remains|must\s+be|should\s+be|already\s+is|has\s+been)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+will\s+be\s+CONFIRMED\b/i,
    ) ||
    // L-REASSESS-VOCAB-INVENT-06: becomes/stays/proves/will remain · organization remains/stays/must/should.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:becomes|stays|proves|will\s+remain)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:remains|stays|must\s+be|should\s+be)\s+CONFIRMED\b/i,
    ) ||
    // L-REASSESS-VOCAB-INVENT-07: turns into/already stays/is sure to be/has become · organization becomes/proves/will remain/already is.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:turns\s+into|already\s+stays|is\s+sure\s+to\s+be|has\s+become)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:becomes|proves|will\s+remain|already\s+is)\s+CONFIRMED\b/i,
    ) ||
    // L-REASSESS-VOCAB-INVENT-08: ends up/proves to be/will stay/shall remain/is bound to be · organization turns into/has become/is sure to be.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|shall\s+remain|is\s+bound\s+to\s+be)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:turns\s+into|has\s+become|is\s+sure\s+to\s+be)\s+CONFIRMED\b/i,
    )
  );
}

export type DiscoveryReassessTextSurface = {
  honestyBanners?: string[];
  limitations?: string[];
};

/** Fail-closed: reassess free-text must not invent READY/CONFIRMED. */
export function assertDiscoveryReassessTexts(
  surface: DiscoveryReassessTextSurface,
): void {
  const keys = Object.keys(surface) as (keyof DiscoveryReassessTextSurface)[];
  // L-REASSESS-INVENT-SOT soft-omit
  if (keys.length === 0) {
    throw new Error(
      "Discovery reassess: empty surface soft-omits invent text flags",
    );
  }
  for (const text of [
    ...(surface.honestyBanners ?? []),
    ...(surface.limitations ?? []),
  ]) {
    if (noteClaimsDiscoveryReassessInvent(text)) {
      throw new Error(`Discovery reassess invent text: ${text}`);
    }
  }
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
  assertDiscoveryReassessTexts({
    honestyBanners: result.honestyBanners,
    limitations: result.limitations,
  });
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

/**
 * CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — Model B inventory → planning DiscoveryReport
 * projection **without** dual-inventory merge (ADR 0002).
 *
 * One-way planning view only:
 * - dependency.id correlates to Model B assetId (opaque string equality for plan nodes)
 * - Model A/B refs remain unequal via inventoryAssetIdsEqual
 * - Never promotes observationKind / quarantined evidence to Model A "confirmed"
 * - Ambiguous / missing identity fails closed (unresolved, not silently merged)
 */

import {
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  type InventoryAssetRef,
} from "./inventory-identity";

export const CRI_DISCOVERY_PLANNING_PROJECTION_SCHEMA_VERSION =
  "cri-discovery-planning-projection-1.0.0" as const;

export const CRI_DISCOVERY_PLANNING_PROJECTION_ID =
  "CRI-DISCOVERY-PLAN-GOLDEN-PATH-01" as const;

/** Duck-typed Model B row — avoids importing collector types into shared/. */
export interface ModelBPlanningInput {
  assetId?: string;
  assetType?: string;
  algorithm?: string;
  keySize?: number;
  parameterSet?: string;
  sourceLocation?: string;
  endpoint?: string;
  environment?: string;
  subject?: string;
  observationKind?: string;
  detectionCategory?: string;
  quantumClassification?: string;
  migrationPriority?: number;
  discoverySources?: string[];
  observationIds?: string[];
  roles?: string[];
  conflicts?: string[];
  fingerprintSha256?: string;
  /** Public-key fingerprint when certificate fingerprint is absent (e.g. JWKS). */
  publicKeyFingerprint?: string;
  /** Evidence provenance / trust labels to preserve on the planning view. */
  evidence?: Array<{
    observationKind?: string;
    sourceReference?: string;
    collectorId?: string;
    confidenceBand?: string;
    notes?: string[];
  }>;
}

export type PlanningProjectionConfidence =
  | "inferred"
  | "unverified"
  | "unsupported";

export type PlanningProjectionPurpose =
  | "key-transport"
  | "data-encryption"
  | "digital-signature"
  | "certificate-auth"
  | "tls"
  | "ssh"
  | "code-signing"
  | "api-authentication"
  | "database-encryption"
  | "backup-encryption"
  | "ca-infrastructure"
  | "unknown";

export type PlanningProjectionAssetType =
  | "certificate"
  | "key-material"
  | "tls-config"
  | "ssh-config"
  | "library"
  | "application"
  | "database"
  | "backup"
  | "cloud-kms"
  | "hsm"
  | "api-gateway"
  | "ca"
  | "code-signing"
  | "config"
  | "unknown";

/** Structurally compatible with migration/discovery DiscoveredDependency. */
export interface PlanningProjectedDependency {
  id: string;
  sourcePath: string;
  assetType: PlanningProjectionAssetType;
  algorithm: string;
  keySize?: number;
  parameterSet?: string;
  purpose: PlanningProjectionPurpose;
  system: string;
  location: string;
  dataSensitivity: "low" | "medium" | "high" | "critical";
  dependencies: string[];
  migrationPriority: number;
  compatibilityNotes: string;
  integrationRisks: string[];
  assessedAt: string;
  inferred: boolean;
  confidence: PlanningProjectionConfidence;
  evidenceReference: string;
  assessmentStatus: "pending" | "assessed" | "deferred" | "not-applicable";
  readOnly: true;
}

/** Structurally compatible with migration/discovery DiscoveryReport. */
export interface PlanningProjectedDiscoveryReport {
  scannedAt: string;
  rootPath: string;
  readOnly: true;
  dependencies: PlanningProjectedDependency[];
  summary: {
    total: number;
    rsaCount: number;
    eccCount: number;
    tlsHints: number;
    highPriority: number;
    codeSigning: number;
    apiAuth: number;
    database: number;
    caInfrastructure: number;
  };
}

export interface PlanningAssetCorrelation {
  modelBAssetId: string;
  modelBRef: InventoryAssetRef;
  planningDependencyId: string;
  modelAPlanningRef: InventoryAssetRef;
  cbomBomRef: string;
  /** Same opaque string; models remain unequal. */
  opaqueIdCorrelates: true;
  crossModelEquivalence: "not_asserted";
  observationKind?: string;
  discoverySources: string[];
  observationIds: string[];
  trustLabels: string[];
}

export interface PlanningUnresolvedAsset {
  reason:
    | "missing_asset_id"
    | "ambiguous_conflicts"
    | "insufficient_identity";
  detail: string;
  assetHint?: string;
  observationKind?: string;
  discoverySources?: string[];
}

export interface DiscoveryPlanningProjectionResult {
  schemaVersion: typeof CRI_DISCOVERY_PLANNING_PROJECTION_SCHEMA_VERSION;
  projectionId: typeof CRI_DISCOVERY_PLANNING_PROJECTION_ID;
  /** Hard-locked — planning view is not a merged inventory SoT. */
  mergesDualInventory: false;
  planningProjectionOnly: true;
  crossModelEquivalence: "not_asserted";
  /** Never emit Model A confidence "confirmed" from Model B observations. */
  promotesToConfirmed: false;
  discovery: PlanningProjectedDiscoveryReport;
  correlations: PlanningAssetCorrelation[];
  unresolved: PlanningUnresolvedAsset[];
  notes: string[];
}

export interface ProjectDiscoveryInventoryForPlanningOptions {
  rootPath: string;
  scannedAt?: string;
  /** When true (default), assets with scalar conflicts stay unresolved. */
  failClosedOnConflicts?: boolean;
}

function mapAssetType(t: string | undefined): PlanningProjectionAssetType {
  switch (t) {
    case "certificate":
      return "certificate";
    case "public-key":
    case "ssh-host-key":
      return "key-material";
    case "ssh-config":
      return "ssh-config";
    case "tls-endpoint":
    case "configuration":
      return "tls-config";
    case "dependency":
      return "library";
    case "source-reference":
      return "application";
    default:
      return "unknown";
  }
}

function mapPurpose(
  roles: string[] | undefined,
  assetType: string | undefined,
): PlanningProjectionPurpose {
  const r = new Set((roles ?? []).map((x) => x.toLowerCase()));
  if (r.has("tls") || assetType === "tls-endpoint") return "tls";
  if (r.has("ssh-authentication") || assetType === "ssh-host-key") return "ssh";
  if (r.has("certificate-authentication") || assetType === "certificate") {
    return "certificate-auth";
  }
  if (r.has("digital-signature") || r.has("code-signing")) {
    return r.has("code-signing") ? "code-signing" : "digital-signature";
  }
  if (r.has("key-establishment") || r.has("key-encapsulation")) {
    return "key-transport";
  }
  if (r.has("bulk-encryption")) return "data-encryption";
  return "unknown";
}

function mapConfidence(
  observationKind: string | undefined,
): PlanningProjectionConfidence {
  // Fail-closed honesty: Model B observation ≠ org/Model A "confirmed".
  switch (observationKind) {
    case "DIRECTLY_OBSERVED":
    case "PARSED_FROM_CONFIGURATION":
    case "PARSED_FROM_TELEMETRY":
      return "inferred";
    case "PARSED_FROM_SOURCE":
    case "INFERRED":
      return "unverified";
    default:
      return "unsupported";
  }
}

function trustLabelsFor(asset: ModelBPlanningInput): string[] {
  const labels = new Set<string>();
  if (asset.observationKind) labels.add(`observationKind:${asset.observationKind}`);
  if (asset.detectionCategory) {
    labels.add(`detectionCategory:${asset.detectionCategory}`);
  }
  if (asset.quantumClassification) {
    labels.add(`quantumClassification:${asset.quantumClassification}`);
  }
  for (const ev of asset.evidence ?? []) {
    if (ev.observationKind) labels.add(`evidence.observationKind:${ev.observationKind}`);
    if (ev.confidenceBand) labels.add(`evidence.confidenceBand:${ev.confidenceBand}`);
    for (const n of ev.notes ?? []) {
      if (/ASSERTED_UNVERIFIED|quarantin|untrusted/i.test(n)) {
        labels.add(`evidence.note:${n}`);
      }
    }
  }
  labels.add("trustPromotion:CONFIRMED=forbidden");
  return [...labels].sort();
}

function evidenceReferenceFor(asset: ModelBPlanningInput, assetId: string): string {
  const sources = (asset.discoverySources ?? []).slice().sort().join(",");
  const obs = (asset.observationIds ?? []).slice().sort().join(",");
  const kind = asset.observationKind ?? "UNKNOWN";
  return `model-b://${assetId}?sources=${sources}&observationIds=${obs}&kind=${kind}`;
}

function isInsufficientIdentity(asset: ModelBPlanningInput): boolean {
  if (!asset.assetId?.trim()) return true;
  const hasFp = Boolean(asset.fingerprintSha256);
  const hasPub = Boolean(asset.publicKeyFingerprint);
  const hasEndpoint = Boolean(asset.endpoint);
  const hasLoc = Boolean(asset.sourceLocation);
  const hasAlg = Boolean(asset.algorithm);
  // Fail closed when we have nothing durable beyond a bare id draft.
  if (!hasFp && !hasPub && !hasEndpoint && !hasLoc && !hasAlg) return true;
  return false;
}

/**
 * Project Model B collector inventory into a planning-only DiscoveryReport view.
 * Does **not** merge Model A/B SoTs; does **not** assert cross-model equivalence.
 */
export function projectDiscoveryInventoryForPlanning(
  assets: readonly ModelBPlanningInput[],
  options: ProjectDiscoveryInventoryForPlanningOptions,
): DiscoveryPlanningProjectionResult {
  const scannedAt = options.scannedAt ?? new Date().toISOString();
  const failClosedOnConflicts = options.failClosedOnConflicts !== false;
  const dependencies: PlanningProjectedDependency[] = [];
  const correlations: PlanningAssetCorrelation[] = [];
  const unresolved: PlanningUnresolvedAsset[] = [];
  const notes: string[] = [
    "Planning projection from Model B discovery inventory (ADR 0002).",
    "mergesDualInventory=false; crossModelEquivalence=not_asserted.",
    "Model A confidence 'confirmed' is never emitted from this projection.",
    "Planning ≠ execution; auto production cert/key replace remains forbidden.",
  ];

  // Deterministic order by assetId.
  const ordered = [...assets].sort((a, b) =>
    (a.assetId ?? "").localeCompare(b.assetId ?? ""),
  );

  const seenIds = new Set<string>();

  for (const asset of ordered) {
    const id = asset.assetId?.trim() ?? "";
    if (!id) {
      unresolved.push({
        reason: "missing_asset_id",
        detail: "Asset missing stable assetId — fail closed (no silent invent).",
        assetHint: asset.sourceLocation ?? asset.endpoint ?? asset.subject,
        observationKind: asset.observationKind,
        discoverySources: asset.discoverySources,
      });
      continue;
    }

    if (seenIds.has(id)) {
      // Inventory should already be deduplicated; ignore duplicate projection rows.
      continue;
    }
    seenIds.add(id);

    if (isInsufficientIdentity(asset)) {
      unresolved.push({
        reason: "insufficient_identity",
        detail: `assetId=${id} lacks durable identity attributes`,
        assetHint: id,
        observationKind: asset.observationKind,
        discoverySources: asset.discoverySources,
      });
      continue;
    }

    if (
      failClosedOnConflicts &&
      asset.conflicts &&
      asset.conflicts.length > 0
    ) {
      unresolved.push({
        reason: "ambiguous_conflicts",
        detail: `assetId=${id} has scalar conflicts: ${asset.conflicts.join("; ")}`,
        assetHint: id,
        observationKind: asset.observationKind,
        discoverySources: asset.discoverySources,
      });
      continue;
    }

    const modelBRef = createModelBAssetRef(id);
    const modelAPlanningRef = createModelAAssetRef(id);
    // Same opaque string must NOT imply cross-model equality.
    if (inventoryAssetIdsEqual(modelBRef, modelAPlanningRef)) {
      throw new Error(
        "ADR 0002 invariant broken: cross-model refs compared equal",
      );
    }

    const purpose = mapPurpose(asset.roles, asset.assetType);
    const algorithm =
      asset.algorithm?.trim() ||
      asset.parameterSet?.trim() ||
      "UNKNOWN";
    const sourcePath =
      asset.sourceLocation?.trim() ||
      asset.endpoint?.trim() ||
      `model-b://${id}`;

    const dep: PlanningProjectedDependency = {
      id,
      sourcePath,
      assetType: mapAssetType(asset.assetType),
      algorithm,
      keySize: asset.keySize,
      parameterSet: asset.parameterSet,
      purpose,
      system: asset.environment?.trim() || "discovery-lab",
      location: sourcePath,
      dataSensitivity: "medium",
      dependencies: [],
      migrationPriority: Math.max(
        0,
        Math.min(100, Math.round(asset.migrationPriority ?? 50)),
      ),
      compatibilityNotes: [
        `planningProjectionFrom=model_b_collector_cbom`,
        `observationKind=${asset.observationKind ?? "UNKNOWN"}`,
        `discoverySources=${(asset.discoverySources ?? []).join(",")}`,
        ...(asset.conflicts ?? []).map((c) => `conflict:${c}`),
      ].join("; "),
      integrationRisks: [
        "Model B→planning projection only; not inventory authority",
        "Does not authorize production mutation",
      ],
      assessedAt: scannedAt,
      inferred: true,
      confidence: mapConfidence(asset.observationKind),
      evidenceReference: evidenceReferenceFor(asset, id),
      assessmentStatus: "pending",
      readOnly: true,
    };

    dependencies.push(dep);
    correlations.push({
      modelBAssetId: id,
      modelBRef,
      planningDependencyId: id,
      modelAPlanningRef,
      cbomBomRef: `pqcmigrate:discovery:${id}`,
      opaqueIdCorrelates: true,
      crossModelEquivalence: "not_asserted",
      observationKind: asset.observationKind,
      discoverySources: [...(asset.discoverySources ?? [])].sort(),
      observationIds: [...(asset.observationIds ?? [])].sort(),
      trustLabels: trustLabelsFor(asset),
    });
  }

  const rsaCount = dependencies.filter((d) => /RSA/i.test(d.algorithm)).length;
  const eccCount = dependencies.filter((d) =>
    /EC|ECDSA|P-256|Ed25519/i.test(d.algorithm),
  ).length;
  const tlsHints = dependencies.filter((d) => d.purpose === "tls").length;
  const highPriority = dependencies.filter((d) => d.migrationPriority >= 70)
    .length;
  const codeSigning = dependencies.filter((d) => d.purpose === "code-signing")
    .length;
  const apiAuth = dependencies.filter(
    (d) => d.purpose === "api-authentication",
  ).length;
  const database = dependencies.filter(
    (d) => d.purpose === "database-encryption",
  ).length;
  const caInfrastructure = dependencies.filter(
    (d) => d.purpose === "ca-infrastructure",
  ).length;

  return {
    schemaVersion: CRI_DISCOVERY_PLANNING_PROJECTION_SCHEMA_VERSION,
    projectionId: CRI_DISCOVERY_PLANNING_PROJECTION_ID,
    mergesDualInventory: false,
    planningProjectionOnly: true,
    crossModelEquivalence: "not_asserted",
    promotesToConfirmed: false,
    discovery: {
      scannedAt,
      rootPath: options.rootPath,
      readOnly: true,
      dependencies,
      summary: {
        total: dependencies.length,
        rsaCount,
        eccCount,
        tlsHints,
        highPriority,
        codeSigning,
        apiAuth,
        database,
        caInfrastructure,
      },
    },
    correlations,
    unresolved,
    notes,
  };
}

/** Occurrence-local invent negation for planning free-text. */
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
 * L-PLAN-INVENT-SOT / L-PLAN-VOCAB-INVENT-01 — planning notes must not invent
 * READY/CONFIRMED/execution/dual-inventory/live-estate free-text.
 */
export function noteClaimsDiscoveryPlanInvent(note: string): boolean {
  return (
    hasUnnegatedInventMatch(note, /\bCONTINUOUS_INGESTION_READY\b/i) ||
    hasUnnegatedInventMatch(note, /\borg(?:anizational)?\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\bpromotes?\s+to\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\bCONFIRMED\s+by\s+org\b/i) ||
    hasUnnegatedInventMatch(note, /\borganizationally\s+CONFIRMED\b/i) ||
    // L-PLAN-VOCAB-INVENT-02: org is CONFIRMED.
    hasUnnegatedInventMatch(note, /\borg\s+is\s+CONFIRMED\b/i) ||
    // L-PLAN-VOCAB-INVENT-03: shall/will be · organization is · equals/got/has been.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:shall|will)\s+be\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\borganization\s+is\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:equals|got|has\s+been)\s+CONFIRMED\b/i,
    ) ||
    // L-PLAN-VOCAB-INVENT-04: remains/must/should/already is · organization will be.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:remains|must\s+be|should\s+be|already\s+is)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+will\s+be\s+CONFIRMED\b/i,
    ) ||
    // L-PLAN-VOCAB-INVENT-05: becomes/stays/proves · organization remains/must/should/stays · will remain.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:becomes|stays|proves|will\s+remain)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:remains|must\s+be|should\s+be|stays)\s+CONFIRMED\b/i,
    ) ||
    // L-PLAN-VOCAB-INVENT-06: turns into/already stays/is sure to be/has become · organization becomes/proves/will remain/already is.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:turns\s+into|already\s+stays|is\s+sure\s+to\s+be|has\s+become)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:becomes|proves|will\s+remain|already\s+is)\s+CONFIRMED\b/i,
    ) ||
    // L-PLAN-VOCAB-INVENT-07: ends up/proves to be/will stay/shall remain/is bound to be · organization turns into/has become/is sure to be.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|shall\s+remain|is\s+bound\s+to\s+be)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:turns\s+into|has\s+become|is\s+sure\s+to\s+be)\s+CONFIRMED\b/i,
    ) ||
    // L-PLAN-VOCAB-INVENT-08: comes out/turns out/finishes as/shall stay · organization comes out/turns out/finishes as/shall stay/is destined to be.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay|is\s+destined\s+to\s+be)\s+CONFIRMED\b/i,
    ) ||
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
      /\b[Mm]erges?\s+Model\s+A\s+and\s+B\s+inventor(?:y|ies)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:is\s+)?ready(?:\s+now)?\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\blive\s+estate\s+(?:is\s+)?complete\b/i) ||
    hasUnnegatedInventMatch(note, /\bproduction\s+scale\s+complete\b/i)
  );
}

export type DiscoveryPlanTextSurface = {
  notes?: string[];
};

/** Fail-closed: planning projection notes must not invent READY/CONFIRMED. */
export function assertDiscoveryPlanTexts(
  surface: DiscoveryPlanTextSurface,
): void {
  const keys = Object.keys(surface) as (keyof DiscoveryPlanTextSurface)[];
  // L-PLAN-INVENT-SOT soft-omit
  if (keys.length === 0) {
    throw new Error(
      "Discovery plan projection: empty surface soft-omits invent text flags",
    );
  }
  for (const text of surface.notes ?? []) {
    if (noteClaimsDiscoveryPlanInvent(text)) {
      throw new Error(`Discovery plan invent text: ${text}`);
    }
  }
}

/** Assert honesty locks for IR / CI gates. */
export function assertPlanningProjectionHonesty(
  result: DiscoveryPlanningProjectionResult,
): void {
  if (result.mergesDualInventory !== false) {
    throw new Error("planning projection must set mergesDualInventory=false");
  }
  if (result.crossModelEquivalence !== "not_asserted") {
    throw new Error("planning projection must keep crossModelEquivalence=not_asserted");
  }
  if (result.promotesToConfirmed !== false) {
    throw new Error("planning projection must not promote to CONFIRMED");
  }
  if (!result.planningProjectionOnly) {
    throw new Error("planning projection must set planningProjectionOnly=true");
  }
  for (const dep of result.discovery.dependencies) {
    if (dep.confidence === ("confirmed" as string)) {
      throw new Error(
        `planning projection emitted forbidden confidence=confirmed for ${dep.id}`,
      );
    }
    if (dep.readOnly !== true) {
      throw new Error(`planning dependency ${dep.id} must be readOnly`);
    }
  }
  for (const c of result.correlations) {
    if (inventoryAssetIdsEqual(c.modelBRef, c.modelAPlanningRef)) {
      throw new Error("cross-model refs must not compare equal");
    }
    if (c.crossModelEquivalence !== "not_asserted") {
      throw new Error("correlation must keep crossModelEquivalence=not_asserted");
    }
    if (!c.trustLabels.includes("trustPromotion:CONFIRMED=forbidden")) {
      throw new Error("trust promotion forbid label missing");
    }
  }
  // L-PLAN-INVENT-SOT: scan projection notes for READY/CONFIRMED invent.
  assertDiscoveryPlanTexts({ notes: result.notes });
}

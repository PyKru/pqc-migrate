/**
 * CRI-DISCOVERY-RI-BINDING-01 — Model B inventory → RI AssetMatchInput projection
 * **without** dual-inventory merge (ADR 0002).
 *
 * One-way RI matching view only:
 * - assetId correlates to Model B inventory / CBOM bom-ref / planning dependency.id
 * - Catalog ids are string-equal to cri/catalog CATALOG_SEEDS (no shared→cri import)
 * - Family-only rows omit parameterSetId (fail-closed at applicability)
 * - Never invents CONFIRMED / READY / org authority
 */

export const CRI_DISCOVERY_RI_PROJECTION_SCHEMA_VERSION =
  "cri-discovery-ri-projection-1.0.0" as const;

export const CRI_DISCOVERY_RI_BINDING_ID =
  "CRI-DISCOVERY-RI-BINDING-01" as const;

/** Stable catalog ids — must match `cri/catalog.ts` CATALOG_SEEDS literals. */
export const RI_CATALOG_IDS = {
  afMlKem: "srm-af-ml-kem",
  afMlDsa: "srm-af-ml-dsa",
  pfModuleLwe: "srm-pf-module-lwe",
  ps512: "srm-ps-mlkem-512-v1",
  ps768: "srm-ps-mlkem-768-v1",
  ps1024: "srm-ps-mlkem-1024-v1",
  psMlDsa44: "srm-ps-mldsa-44-v1",
} as const;

/** Duck-typed Model B row — avoids importing collector types into shared/. */
export interface ModelBRiInput {
  assetId?: string;
  algorithm?: string;
  algorithmFamily?: string;
  parameterSet?: string;
  negotiatedKeyExchange?: string;
  selectedKeyExchangeGroup?: string;
  certificatePublicKeyAlgorithm?: string;
  sourceLocation?: string;
  endpoint?: string;
  subject?: string;
  observationKind?: string;
  detectionCategory?: string;
  discoverySources?: string[];
  conflicts?: string[];
}

/** Structurally compatible with cri `AssetMatchInput`. */
export interface RiAssetMatchProjection {
  assetId: string;
  assetLabel?: string;
  algorithmFamilyId?: string;
  parameterSetId?: string;
  publishedParameterName?: string;
  inventoryProvenance?: string;
  problemFamilyId?: string;
}

export type RiProjectionUnresolvedReason =
  | "missing_asset_id"
  | "ambiguous_parameter_hints"
  | "conflicting_observations";

export interface RiProjectionUnresolved {
  reason: RiProjectionUnresolvedReason;
  detail: string;
  sourceHints: string[];
}

export interface DiscoveryRiProjectionResult {
  bindingId: typeof CRI_DISCOVERY_RI_BINDING_ID;
  schemaVersion: typeof CRI_DISCOVERY_RI_PROJECTION_SCHEMA_VERSION;
  assets: RiAssetMatchProjection[];
  unresolved: RiProjectionUnresolved[];
  mergesDualInventory: false;
  promotesToConfirmed: false;
  readinessClaim: null;
  continuousIngestionReady: false;
}

export interface ProjectDiscoveryInventoryForRiOptions {
  /** When true (default), conflicting param hints fail closed into unresolved. */
  failClosedOnAmbiguity?: boolean;
}

function collectHintStrings(asset: ModelBRiInput): string[] {
  return [
    asset.parameterSet,
    asset.algorithm,
    asset.negotiatedKeyExchange,
    asset.selectedKeyExchangeGroup,
    asset.certificatePublicKeyAlgorithm,
    asset.algorithmFamily,
  ].filter((s): s is string => typeof s === "string" && s.trim().length > 0);
}

function extractPublishedParameterNames(hints: string[]): string[] {
  const found = new Set<string>();
  for (const h of hints) {
    const upper = h.toUpperCase();
    for (const m of upper.matchAll(/\bML-KEM-(512|768|1024)\b/g)) {
      found.add(`ML-KEM-${m[1]}`);
    }
    for (const m of upper.matchAll(/\bML-DSA-(44|65|87)\b/g)) {
      found.add(`ML-DSA-${m[1]}`);
    }
    // Bare Kyber legacy nicknames — map only when sized
    for (const m of upper.matchAll(/\bKYBER(512|768|1024)\b/g)) {
      found.add(`ML-KEM-${m[1]}`);
    }
  }
  return [...found].sort();
}

function detectFamily(hints: string[], algorithmFamily?: string): {
  algorithmFamilyId?: string;
  problemFamilyId?: string;
  familyLabel?: string;
} {
  const blob = `${algorithmFamily ?? ""} ${hints.join(" ")}`.toUpperCase();
  if (/\bML-KEM\b|\bKYBER\b/.test(blob)) {
    return {
      algorithmFamilyId: RI_CATALOG_IDS.afMlKem,
      problemFamilyId: RI_CATALOG_IDS.pfModuleLwe,
      familyLabel: "ML-KEM",
    };
  }
  if (/\bML-DSA\b|\bDILITHIUM\b/.test(blob)) {
    return {
      algorithmFamilyId: RI_CATALOG_IDS.afMlDsa,
      problemFamilyId: RI_CATALOG_IDS.pfModuleLwe,
      familyLabel: "ML-DSA",
    };
  }
  // RSA/ECC/AES/etc.: participate in inventory provenance only — no invented SRM AF.
  return {};
}

function parameterSetIdForPublishedName(
  name: string,
): string | undefined {
  switch (name) {
    case "ML-KEM-512":
      return RI_CATALOG_IDS.ps512;
    case "ML-KEM-768":
      return RI_CATALOG_IDS.ps768;
    case "ML-KEM-1024":
      return RI_CATALOG_IDS.ps1024;
    case "ML-DSA-44":
      return RI_CATALOG_IDS.psMlDsa44;
    default:
      return undefined;
  }
}

/**
 * Project Model B discovery assets into RI match inputs.
 * Opaque assetId correlation only — does not merge Model A/B.
 */
export function projectDiscoveryInventoryForRi(
  assets: readonly ModelBRiInput[],
  options: ProjectDiscoveryInventoryForRiOptions = {},
): DiscoveryRiProjectionResult {
  const failClosed = options.failClosedOnAmbiguity !== false;
  const projected: RiAssetMatchProjection[] = [];
  const unresolved: RiProjectionUnresolved[] = [];

  for (const asset of assets) {
    const hints = collectHintStrings(asset);
    if (!asset.assetId || asset.assetId.trim().length === 0) {
      unresolved.push({
        reason: "missing_asset_id",
        detail: "Model B row lacks assetId — fail closed",
        sourceHints: hints,
      });
      continue;
    }

    if (
      failClosed &&
      Array.isArray(asset.conflicts) &&
      asset.conflicts.length > 0
    ) {
      unresolved.push({
        reason: "conflicting_observations",
        detail: `Asset ${asset.assetId} has unresolved conflicts; not projected into RI match`,
        sourceHints: hints,
      });
      continue;
    }

    const publishedNames = extractPublishedParameterNames(hints);
    if (failClosed && publishedNames.length > 1) {
      unresolved.push({
        reason: "ambiguous_parameter_hints",
        detail: `Asset ${asset.assetId} has multiple parameter hints: ${publishedNames.join(", ")}`,
        sourceHints: hints,
      });
      continue;
    }

    const family = detectFamily(hints, asset.algorithmFamily);
    const publishedParameterName = publishedNames[0];
    const parameterSetId = publishedParameterName
      ? parameterSetIdForPublishedName(publishedParameterName)
      : undefined;

    const labelBits = [
      family.familyLabel,
      publishedParameterName,
      asset.sourceLocation ?? asset.endpoint ?? asset.subject,
    ].filter(Boolean);

    projected.push({
      assetId: asset.assetId,
      assetLabel: labelBits.length ? labelBits.join(" · ") : asset.assetId,
      algorithmFamilyId: family.algorithmFamilyId,
      problemFamilyId: family.problemFamilyId,
      publishedParameterName,
      parameterSetId,
      inventoryProvenance: [
        "model_b_discovery",
        ...(asset.discoverySources ?? []),
        asset.observationKind,
        asset.detectionCategory,
        asset.sourceLocation,
      ]
        .filter(Boolean)
        .join("|"),
    });
  }

  return {
    bindingId: CRI_DISCOVERY_RI_BINDING_ID,
    schemaVersion: CRI_DISCOVERY_RI_PROJECTION_SCHEMA_VERSION,
    assets: projected,
    unresolved,
    mergesDualInventory: false,
    promotesToConfirmed: false,
    readinessClaim: null,
    continuousIngestionReady: false,
  };
}

export function assertDiscoveryRiProjectionHonesty(
  result: DiscoveryRiProjectionResult,
): void {
  if (result.mergesDualInventory !== false) {
    throw new Error("RI projection must set mergesDualInventory: false");
  }
  if (result.promotesToConfirmed !== false) {
    throw new Error("RI projection must set promotesToConfirmed: false");
  }
  if (result.readinessClaim !== null) {
    throw new Error("RI projection must keep readinessClaim: null");
  }
  if (result.continuousIngestionReady !== false) {
    throw new Error(
      "RI projection must never claim continuousIngestionReady",
    );
  }
  if (result.bindingId !== CRI_DISCOVERY_RI_BINDING_ID) {
    throw new Error("unexpected RI binding id");
  }
}

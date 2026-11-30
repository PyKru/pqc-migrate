/**
 * Evidence integrity gate for exposure decisions (E2E-EXP-01).
 *
 * Passive matching digest proves consistency with a recorded hash — not source
 * authenticity. Decisive exposure states require INTACT verification for every
 * passive artifact that supports the matched asset.
 */

import type { CryptographicAsset } from "../discovery/types";
import type {
  ArtifactIntegrityCheck,
  ArtifactIntegrityStatus,
} from "../discovery/collectors/passive-network/types";
import type { InventoryMatch } from "./types";

export interface EvidenceTrustCheckRecord {
  sourcePath: string;
  status: ArtifactIntegrityStatus | "UNVERIFIED";
  expectedSha256?: string;
  currentSha256?: string;
  detail: string;
}

export interface AssetEvidenceTrustResult {
  assetId: string;
  requiresPassiveIntegrity: boolean;
  trusted: boolean;
  checks: EvidenceTrustCheckRecord[];
  blockingReason?: string;
}

export interface EvidenceTrustContext {
  /**
   * Integrity checks keyed by absolute/source path (from verifyPassive*).
   * Absence of a check for a required passive path is treated as UNVERIFIED.
   */
  checksBySourcePath?: Map<string, ArtifactIntegrityCheck> | Record<string, ArtifactIntegrityCheck>;
  /** Inventory assets providing evidence sourceReference paths. */
  assets?: CryptographicAsset[];
}

function asMap(
  input?: Map<string, ArtifactIntegrityCheck> | Record<string, ArtifactIntegrityCheck>,
): Map<string, ArtifactIntegrityCheck> {
  if (!input) return new Map();
  if (input instanceof Map) return input;
  return new Map(Object.entries(input));
}

export function assetUsesPassiveEvidence(asset: CryptographicAsset): boolean {
  if (asset.discoverySources.some((s) => s.startsWith("passive-network"))) {
    return true;
  }
  return asset.evidence.some((e) => e.collectorId === "passive-network");
}

export function passiveSourcePaths(asset: CryptographicAsset): string[] {
  const paths = new Set<string>();
  for (const ev of asset.evidence) {
    if (ev.collectorId === "passive-network" && ev.sourceReference) {
      paths.add(ev.sourceReference);
    }
  }
  return [...paths].sort();
}

/**
 * Evaluate whether an asset's passive evidence is integrity-trusted for
 * decisive exposure classification.
 */
export function evaluateAssetEvidenceTrust(
  asset: CryptographicAsset,
  context: EvidenceTrustContext,
): AssetEvidenceTrustResult {
  const requires = assetUsesPassiveEvidence(asset);
  if (!requires) {
    return {
      assetId: asset.assetId,
      requiresPassiveIntegrity: false,
      trusted: true,
      checks: [],
    };
  }

  const paths = passiveSourcePaths(asset);
  const map = asMap(context.checksBySourcePath);
  const checks: EvidenceTrustCheckRecord[] = [];

  if (paths.length === 0) {
    checks.push({
      sourcePath: "",
      status: "UNVERIFIED",
      detail:
        "Passive-sourced asset has no sourceReference paths — cannot establish artifact integrity.",
    });
    return {
      assetId: asset.assetId,
      requiresPassiveIntegrity: true,
      trusted: false,
      checks,
      blockingReason:
        "Passive evidence lacks source artifact references required for integrity verification.",
    };
  }

  let trusted = true;
  for (const sourcePath of paths) {
    const check = map.get(sourcePath);
    if (!check) {
      trusted = false;
      checks.push({
        sourcePath,
        status: "UNVERIFIED",
        detail:
          "No integrity verification result supplied for this artifact — decisive states forbidden.",
      });
      continue;
    }
    checks.push({
      sourcePath,
      status: check.status,
      expectedSha256: check.expectedSha256,
      currentSha256: check.currentSha256,
      detail: check.detail ?? `Integrity status ${check.status}`,
    });
    if (check.status !== "INTACT") {
      trusted = false;
    }
  }

  return {
    assetId: asset.assetId,
    requiresPassiveIntegrity: true,
    trusted,
    checks,
    blockingReason: trusted
      ? undefined
      : "One or more passive artifacts are not INTACT; decisive exposure states are blocked.",
  };
}

export function buildTrustByAssetId(
  matches: InventoryMatch[],
  context: EvidenceTrustContext,
): Map<string, AssetEvidenceTrustResult> {
  const assets = context.assets ?? [];
  const byId = new Map(assets.map((a) => [a.assetId, a]));
  const out = new Map<string, AssetEvidenceTrustResult>();
  const assetIds = [...new Set(matches.map((m) => m.assetId))];

  for (const assetId of assetIds) {
    const asset = byId.get(assetId);
    if (!asset) {
      // Match without asset record: if match looks telemetry-backed, fail closed.
      const telemetry = matches.some(
        (m) =>
          m.assetId === assetId &&
          (m.observationKind === "PARSED_FROM_TELEMETRY" ||
            m.matchingRule.includes("passive")),
      );
      out.set(assetId, {
        assetId,
        requiresPassiveIntegrity: telemetry,
        trusted: !telemetry,
        checks: telemetry
          ? [
              {
                sourcePath: "",
                status: "UNVERIFIED",
                detail:
                  "Inventory asset record missing for telemetry-backed match — integrity cannot be established.",
              },
            ]
          : [],
        blockingReason: telemetry
          ? "Telemetry-backed match without asset record cannot substantiate a decisive exposure state."
          : undefined,
      });
      continue;
    }
    out.set(assetId, evaluateAssetEvidenceTrust(asset, context));
  }
  return out;
}

/** Decisive states that must not be issued on untrusted passive evidence. */
export const DECISIVE_EXPOSURE_STATES = new Set([
  "CONFIRMED_AFFECTED",
  "NOT_AFFECTED_BY_THIS_FINDING",
] as const);

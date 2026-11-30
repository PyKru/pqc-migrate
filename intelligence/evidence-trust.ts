/**
 * Evidence integrity gate for exposure decisions
 * (E2E-EXP-01 / TB-REV-01 / TB-REV-02 / TB-REV-02-R2).
 *
 * TB-REV-01: Never trust caller-supplied `status: "INTACT"`. Re-hash the artifact
 * at assessment time against the digest recorded on the inventory evidence.
 *
 * TB-REV-02: Passive origin signals (collectorId, discoverySources, method) still
 * require integrity even when stripable markers are removed from some fields.
 *
 * TB-REV-02-R2: Integrity requirements derive from authoritative artifact bindings
 * and passive origin signals — NOT from mutable match/asset/evidence
 * `observationKind`. Rewriting classification to DIRECTLY_OBSERVED (or UNKNOWN)
 * cannot skip re-hash when a sourceReference+digest binding exists.
 *
 * INV-CUST: Path+digest bindings that require integrity also require a valid
 * inventory custody receipt minted from verified artifact bytes. Forged
 * inventory digests alone cannot authorize CONFIRMED (DIGFORGE residual).
 *
 * A matching digest proves consistency with a recorded hash — not source
 * authenticity. Decisive exposure states require INTACT re-verification.
 */

import type { CryptographicAsset, DiscoveryEvidence } from "../discovery/types";
import { createVerifiedArtifactSnapshotSync } from "../discovery/collectors/passive-network/verified-snapshot";
import type {
  ArtifactIntegrityCheck,
  ArtifactIntegrityStatus,
} from "../discovery/collectors/passive-network/types";
import type { InventoryMatch } from "./types";
import {
  findCustodyReceiptForBinding,
  verifyInventoryCustodyReceipt,
  type InventoryCustodyReceipt,
} from "../discovery/inventory-custody";

export interface EvidenceTrustCheckRecord {
  sourcePath: string;
  status: ArtifactIntegrityStatus | "UNVERIFIED";
  expectedSha256?: string;
  currentSha256?: string;
  detail: string;
  /** True when status came from re-hash / authoritative snapshot, not a caller label. */
  authoritative: boolean;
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
   * Optional hints (paths / expected digests). Status fields are ignored.
   * Authoritative expected digests come from inventory evidence when present.
   */
  checksBySourcePath?: Map<string, ArtifactIntegrityCheck> | Record<string, ArtifactIntegrityCheck>;
  /** Inventory assets providing evidence sourceReference paths. */
  assets?: CryptographicAsset[];
  /** Matches for provenance class detection (TB-REV-02). */
  matches?: InventoryMatch[];
  /** INV-CUST: custody receipts minted from verified artifact bytes. */
  inventoryCustodyReceipts?: InventoryCustodyReceipt[];
  maxFileBytes?: number;
}

function asMap(
  input?: Map<string, ArtifactIntegrityCheck> | Record<string, ArtifactIntegrityCheck>,
): Map<string, ArtifactIntegrityCheck> {
  if (!input) return new Map();
  if (input instanceof Map) return input;
  return new Map(Object.entries(input));
}

const TELEMETRY_KINDS = new Set(["PARSED_FROM_TELEMETRY"]);

/**
 * Passive origin signals that do not rely solely on mutable observationKind.
 * observationKind may still affirm telemetry, but rewriting it away must not
 * erase other origin signals.
 */
export function evidenceHasPassiveOriginSignals(ev: DiscoveryEvidence): boolean {
  if (ev.collectorId === "passive-network") return true;
  if ((ev.method ?? "").includes("tls-handshake")) return true;
  // Affirmative telemetry label still counts as a require-signal (never an exemption).
  if (TELEMETRY_KINDS.has(ev.observationKind)) return true;
  return false;
}

/** @deprecated Prefer evidenceHasPassiveOriginSignals — name retained for callers. */
export function evidenceLooksLikeTelemetry(ev: DiscoveryEvidence): boolean {
  return evidenceHasPassiveOriginSignals(ev);
}

/**
 * Authoritative artifact binding: a path plus a recorded digest that must be
 * re-hashed before decisive exposure states (TB-REV-02-R2).
 * Classification metadata cannot waive this binding.
 */
export function evidenceHasArtifactIntegrityBinding(ev: DiscoveryEvidence): boolean {
  return Boolean(ev.sourceReference && ev.contentFingerprint);
}

export function assetHasArtifactIntegrityBinding(asset: CryptographicAsset): boolean {
  if (asset.evidence.some((e) => evidenceHasArtifactIntegrityBinding(e))) {
    return true;
  }
  // Metadata digest with at least one sourceReference path
  if (asset.metadata?.sourceArtifactHash) {
    return asset.evidence.some((e) => Boolean(e.sourceReference));
  }
  return false;
}

export function assetHasPassiveOriginSignals(asset: CryptographicAsset): boolean {
  if (asset.discoverySources.some((s) => s.startsWith("passive-network"))) {
    return true;
  }
  return asset.evidence.some((e) => evidenceHasPassiveOriginSignals(e));
}

export function assetUsesPassiveEvidence(asset: CryptographicAsset): boolean {
  // Affirmative observationKind still requires; rewritten-away kind does not exempt.
  if (asset.observationKind === "PARSED_FROM_TELEMETRY") return true;
  return assetHasPassiveOriginSignals(asset) || assetHasArtifactIntegrityBinding(asset);
}

/**
 * Whether artifact integrity re-hash is required before decisive exposure states.
 *
 * TB-REV-02-R2: Authority is artifact bindings + passive origin signals +
 * passive matching rules. Mutable match/asset observationKind cannot exempt.
 * observationKind may only add requirements (telemetry label), never remove them.
 */
export function requiresArtifactIntegrity(
  asset: CryptographicAsset | undefined,
  matchesForAsset: InventoryMatch[],
): boolean {
  if (asset) {
    // Authoritative: bound path+digest always requires re-hash (classification-independent).
    if (assetHasArtifactIntegrityBinding(asset)) return true;
    if (assetHasPassiveOriginSignals(asset)) return true;
    if (asset.observationKind === "PARSED_FROM_TELEMETRY") return true;
  }

  if (
    matchesForAsset.some(
      (m) =>
        m.matchingRule.includes("passive") ||
        // Affirmative only — rewriting this away cannot skip when binding exists above.
        TELEMETRY_KINDS.has(m.observationKind),
    )
  ) {
    return true;
  }

  // Orphan match (no asset): fail closed for telemetry-class matches.
  if (!asset) {
    return matchesForAsset.some(
      (m) =>
        TELEMETRY_KINDS.has(m.observationKind) ||
        m.matchingRule.includes("passive"),
    );
  }

  return false;
}

/**
 * Paths that must be integrity-verified when integrity is required.
 * When required, every sourceReference with a digest binding is included —
 * classification on individual evidence rows cannot drop a path.
 */
export function integritySourcePaths(
  asset: CryptographicAsset,
  requireIntegrity: boolean,
): string[] {
  const paths = new Set<string>();
  for (const ev of asset.evidence) {
    if (!ev.sourceReference) continue;
    if (
      requireIntegrity ||
      evidenceHasArtifactIntegrityBinding(ev) ||
      evidenceHasPassiveOriginSignals(ev)
    ) {
      paths.add(ev.sourceReference);
    }
  }
  // Metadata fallback when evidence was partially stripped but hash remains
  if (paths.size === 0 && requireIntegrity && asset.metadata?.sourceArtifactHash) {
    // No path — cannot verify; caller gets UNVERIFIED via empty paths handling
  }
  return [...paths].sort();
}

/** Recorded ingest digest for a path — authoritative expected value (not caller status). */
export function recordedDigestForPath(
  asset: CryptographicAsset,
  sourcePath: string,
): { expectedSha256?: string; expectedByteLength?: number } {
  for (const ev of asset.evidence) {
    if (ev.sourceReference === sourcePath && ev.contentFingerprint) {
      const len = Number(asset.metadata?.sourceArtifactByteLength);
      return {
        expectedSha256: ev.contentFingerprint,
        expectedByteLength: Number.isFinite(len) && len > 0 ? len : undefined,
      };
    }
  }
  if (asset.metadata?.sourceArtifactHash) {
    const firstPath = asset.evidence[0]?.sourceReference;
    if (!firstPath || firstPath === sourcePath) {
      const len = Number(asset.metadata.sourceArtifactByteLength);
      return {
        expectedSha256: asset.metadata.sourceArtifactHash,
        expectedByteLength: Number.isFinite(len) && len > 0 ? len : undefined,
      };
    }
  }
  return {};
}

/**
 * Authoritative re-hash at decision time. Ignores caller `status` entirely (TB-REV-01).
 */
export function reverifyPathAuthoritatively(
  sourcePath: string,
  expectedSha256: string | undefined,
  options?: {
    expectedByteLength?: number;
    maxFileBytes?: number;
    callerExpectedSha256?: string;
  },
): EvidenceTrustCheckRecord {
  if (!expectedSha256) {
    return {
      sourcePath,
      status: "UNVERIFIED",
      authoritative: true,
      detail:
        "No ingest-recorded digest on inventory evidence — cannot authoritatively verify artifact.",
    };
  }
  // Reject caller trying to substitute a different expected digest
  if (
    options?.callerExpectedSha256 &&
    options.callerExpectedSha256 !== expectedSha256
  ) {
    return {
      sourcePath,
      status: "UNVERIFIED",
      expectedSha256,
      authoritative: true,
      detail:
        "Caller-supplied expectedSha256 diverges from inventory-recorded digest — integrity row rejected.",
    };
  }

  const snap = createVerifiedArtifactSnapshotSync(sourcePath, {
    expectedSha256,
    expectedByteLength: options?.expectedByteLength,
    maxBytes: options?.maxFileBytes,
  });

  return {
    sourcePath,
    status: snap.status,
    expectedSha256: snap.expectedSha256,
    currentSha256: snap.sha256 || undefined,
    detail: `${snap.detail} [authoritative re-hash at assessment]`,
    authoritative: true,
  };
}

/**
 * Evaluate whether an asset's passive/telemetry evidence is integrity-trusted.
 */
export function evaluateAssetEvidenceTrust(
  asset: CryptographicAsset,
  context: EvidenceTrustContext,
  matchesForAsset: InventoryMatch[] = [],
): AssetEvidenceTrustResult {
  const requires = requiresArtifactIntegrity(asset, matchesForAsset);
  if (!requires) {
    return {
      assetId: asset.assetId,
      requiresPassiveIntegrity: false,
      trusted: true,
      checks: [],
    };
  }

  const paths = integritySourcePaths(asset, true);
  const hintMap = asMap(context.checksBySourcePath);
  const checks: EvidenceTrustCheckRecord[] = [];

  if (paths.length === 0) {
    checks.push({
      sourcePath: "",
      status: "UNVERIFIED",
      authoritative: true,
      detail:
        "Telemetry/passive evidence class requires artifact integrity but no sourceReference paths remain.",
    });
    return {
      assetId: asset.assetId,
      requiresPassiveIntegrity: true,
      trusted: false,
      checks,
      blockingReason:
        "Telemetry-backed assessment lacks source artifact paths for authoritative re-hash.",
    };
  }

  let trusted = true;
  for (const sourcePath of paths) {
    const recorded = recordedDigestForPath(asset, sourcePath);
    const hint = hintMap.get(sourcePath);
    // Prefer inventory-recorded digest; fall back to hint expected only if inventory lacks one
    const expected = recorded.expectedSha256 ?? hint?.expectedSha256;
    const byteLen = recorded.expectedByteLength ?? hint?.expectedByteLength;

    // INV-CUST: forged inventory digests without a mint-backed receipt cannot trust
    if (expected) {
      const receipt = findCustodyReceiptForBinding(
        context.inventoryCustodyReceipts,
        sourcePath,
        expected,
      );
      if (!receipt) {
        checks.push({
          sourcePath,
          status: "UNVERIFIED",
          expectedSha256: expected,
          authoritative: true,
          detail:
            "Missing inventory custody receipt for path+digest binding — forged or unbound inventory digests cannot authorize decisive states.",
        });
        trusted = false;
        continue;
      }
      const custody = verifyInventoryCustodyReceipt(receipt, {
        sourcePath,
        contentSha256: expected,
      });
      if (!custody.ok) {
        checks.push({
          sourcePath,
          status: "UNVERIFIED",
          expectedSha256: expected,
          authoritative: true,
          detail: `Inventory custody verification failed: ${custody.detail}`,
        });
        trusted = false;
        continue;
      }
    }

    // If only a hint exists with status but we have no expected at all — UNVERIFIED
    // Never use hint.status
    const check = reverifyPathAuthoritatively(sourcePath, expected, {
      expectedByteLength: byteLen,
      maxFileBytes: context.maxFileBytes,
      callerExpectedSha256: hint?.expectedSha256,
    });
    checks.push(check);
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
      : "One or more telemetry artifacts failed authoritative INTACT re-hash; decisive exposure states are blocked.",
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
    const matchesForAsset = matches.filter((m) => m.assetId === assetId);

    if (!asset) {
      const telemetry = requiresArtifactIntegrity(undefined, matchesForAsset);
      out.set(assetId, {
        assetId,
        requiresPassiveIntegrity: telemetry,
        trusted: !telemetry,
        checks: telemetry
          ? [
              {
                sourcePath: "",
                status: "UNVERIFIED",
                authoritative: true,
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
    out.set(assetId, evaluateAssetEvidenceTrust(asset, context, matchesForAsset));
  }
  return out;
}

/** Decisive states that must not be issued on untrusted passive evidence. */
export const DECISIVE_EXPOSURE_STATES = new Set([
  "CONFIRMED_AFFECTED",
  "NOT_AFFECTED_BY_THIS_FINDING",
] as const);

/** @deprecated Use integritySourcePaths — kept for callers expecting the old name. */
export function passiveSourcePaths(asset: CryptographicAsset): string[] {
  return integritySourcePaths(asset, assetUsesPassiveEvidence(asset));
}

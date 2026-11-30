import { createHash } from "node:crypto";
import type { CryptographicAsset, DiscoveryObservation } from "./types";

/**
 * Stable identity from durable cryptographic / location attributes — not scan order.
 * When a certificate/public-key fingerprint exists, it dominates (roles may differ
 * across collectors observing the same material).
 */
export function computeAssetId(parts: {
  assetType: string;
  fingerprintSha256?: string;
  publicKeyFingerprint?: string;
  endpoint?: string;
  sourceLocation?: string;
  algorithm?: string;
  roles?: string[];
  subject?: string;
}): string {
  if (parts.fingerprintSha256) {
    const key = ["fp", parts.assetType, parts.fingerprintSha256].join("|");
    return createHash("sha256").update(key).digest("hex").slice(0, 32);
  }
  if (parts.publicKeyFingerprint) {
    const key = ["pub", parts.assetType, parts.publicKeyFingerprint].join("|");
    return createHash("sha256").update(key).digest("hex").slice(0, 32);
  }
  if (parts.endpoint) {
    const key = ["ep", parts.assetType, parts.endpoint].join("|");
    return createHash("sha256").update(key).digest("hex").slice(0, 32);
  }
  const key = [
    parts.assetType,
    parts.sourceLocation ?? "",
    parts.algorithm ?? "",
    (parts.roles ?? []).slice().sort().join(","),
    parts.subject ?? "",
  ].join("|");
  return createHash("sha256").update(key).digest("hex").slice(0, 32);
}

export function fingerprintBytes(data: Buffer | string): string {
  return createHash("sha256")
    .update(typeof data === "string" ? data : data)
    .digest("hex");
}

/**
 * Merge observations that share the same stable assetId.
 * Preserves all evidence and discoverySources; prefers DIRECTLY_OBSERVED.
 */
export function deduplicateAssets(
  observations: DiscoveryObservation[],
  nowIso: string,
): CryptographicAsset[] {
  const map = new Map<string, CryptographicAsset>();

  for (const obs of observations) {
    const draft = obs.asset;
    const assetId =
      draft.assetId ??
      computeAssetId({
        assetType: draft.assetType,
        fingerprintSha256: draft.fingerprintSha256,
        publicKeyFingerprint: draft.publicKeyFingerprint,
        endpoint: draft.endpoint,
        sourceLocation: draft.sourceLocation,
        algorithm: draft.algorithm,
        roles: draft.roles,
        subject: draft.subject,
      });

    const existing = map.get(assetId);
    if (!existing) {
      map.set(assetId, {
        ...draft,
        assetId,
        firstObservedAt: nowIso,
        lastObservedAt: nowIso,
        relatedAssetIds: draft.relatedAssetIds ?? [],
        discoverySources: [...new Set(draft.discoverySources)],
        evidence: [...draft.evidence],
        classificationReasons: [...draft.classificationReasons],
        roles: [...draft.roles],
      });
      continue;
    }

    existing.lastObservedAt = nowIso;
    existing.discoverySources = [
      ...new Set([...existing.discoverySources, ...draft.discoverySources]),
    ];
    existing.evidence.push(...draft.evidence);
    existing.roles = [...new Set([...existing.roles, ...draft.roles])];
    existing.relatedAssetIds = [
      ...new Set([
        ...(existing.relatedAssetIds ?? []),
        ...(draft.relatedAssetIds ?? []),
      ]),
    ];
    existing.classificationReasons = [
      ...new Set([
        ...existing.classificationReasons,
        ...draft.classificationReasons,
      ]),
    ];
    // Prefer stronger observation kinds
    const rank: Record<string, number> = {
      DIRECTLY_OBSERVED: 4,
      PARSED_FROM_CONFIGURATION: 3,
      PARSED_FROM_SOURCE: 2,
      INFERRED: 1,
      UNKNOWN: 0,
    };
    if (
      (rank[draft.observationKind] ?? 0) >
      (rank[existing.observationKind] ?? 0)
    ) {
      existing.observationKind = draft.observationKind;
    }
    // Fill missing fields from newer observation
    for (const k of Object.keys(draft) as (keyof typeof draft)[]) {
      if (draft[k] !== undefined && (existing as any)[k] === undefined) {
        (existing as any)[k] = draft[k];
      }
    }
    existing.migrationPriority = Math.max(
      existing.migrationPriority,
      draft.migrationPriority,
    );
  }

  return [...map.values()].sort((a, b) => a.assetId.localeCompare(b.assetId));
}

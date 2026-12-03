/**
 * CRI-Discovery stable asset identity helpers — SoT after
 * CRI-TRANSFORM-01-B37 leaf extract (TX-P4-DISC sixth reversible leaf).
 *
 * Extracted from `discovery/identity.ts` (compatibility re-export retained at
 * old path). E2E-EXP-02 honesty: certificate fingerprint ≠ TLS service identity;
 * associations via relatedAssetIds. Does not merge Model A/B inventories
 * (ADR 0002). Holds unchanged.
 */

import { createHash } from "node:crypto";
import type { CryptographicAsset, DiscoveryObservation } from "../../discovery/types";

/**
 * Stable identity from durable cryptographic / location attributes — not scan order.
 *
 * E2E-EXP-02: Certificate fingerprint identifies *certificate material*.
 * TLS service identity is endpoint + environment (+ asset type) — never fingerprint alone.
 * Certificate associations are expressed via relatedAssetIds, not by collapsing services.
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
  detectionCategory?: string;
  environment?: string;
}): string {
  // Certificate inventory entity: fingerprint dominates (material identity).
  if (parts.assetType === "certificate" && parts.fingerprintSha256) {
    const key = [
      "fp",
      parts.assetType,
      parts.fingerprintSha256,
      parts.environment ?? "",
    ].join("|");
    return createHash("sha256").update(key).digest("hex").slice(0, 32);
  }

  // TLS service / endpoint: operational context — fingerprint must not merge services.
  if (parts.assetType === "tls-endpoint") {
    const key = [
      "svc",
      parts.assetType,
      parts.endpoint ?? "",
      parts.environment ?? "",
    ].join("|");
    return createHash("sha256").update(key).digest("hex").slice(0, 32);
  }

  // Other asset types with certificate-like fingerprints (e.g. SSH host keys collected
  // as non-certificate types) may still use fingerprint when no endpoint applies.
  if (parts.fingerprintSha256 && parts.assetType !== "tls-endpoint") {
    const key = [
      "fp",
      parts.assetType,
      parts.fingerprintSha256,
      parts.environment ?? "",
    ].join("|");
    return createHash("sha256").update(key).digest("hex").slice(0, 32);
  }
  if (parts.publicKeyFingerprint) {
    const key = [
      "pub",
      parts.assetType,
      parts.publicKeyFingerprint,
      parts.environment ?? "",
    ].join("|");
    return createHash("sha256").update(key).digest("hex").slice(0, 32);
  }
  if (parts.endpoint) {
    const key = [
      "ep",
      parts.assetType,
      parts.endpoint,
      parts.environment ?? "",
    ].join("|");
    return createHash("sha256").update(key).digest("hex").slice(0, 32);
  }
  const key = [
    parts.assetType,
    parts.sourceLocation ?? "",
    parts.algorithm ?? "",
    parts.detectionCategory ?? "",
    (parts.roles ?? []).slice().sort().join(","),
    parts.subject ?? "",
    parts.environment ?? "",
  ].join("|");
  return createHash("sha256").update(key).digest("hex").slice(0, 32);
}

/** Certificate material id for relating services that present the same cert. */
export function computeCertificateAssetId(
  fingerprintSha256: string,
  environment?: string,
): string {
  return computeAssetId({
    assetType: "certificate",
    fingerprintSha256,
    environment,
  });
}

export function fingerprintBytes(data: Buffer | string): string {
  return createHash("sha256")
    .update(typeof data === "string" ? data : data)
    .digest("hex");
}

const SCALAR_CONFLICT_KEYS = [
  "subject",
  "issuer",
  "algorithm",
  "signatureAlgorithm",
  "negotiatedKeyExchange",
  "selectedKeyExchangeGroup",
  "certificatePublicKeyAlgorithm",
  "negotiatedSignatureScheme",
  "negotiatedCipher",
  "endpoint",
  "sourceLocation",
] as const;

/**
 * Merge observations that share the same stable assetId.
 * Preserves all evidence, observationIds, and discoverySources.
 * Surfaces scalar conflicts instead of silently overwriting.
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
        detectionCategory: draft.detectionCategory,
        environment: draft.environment,
      });

    const observationId = obs.observationId;

    const existing = map.get(assetId);
    if (!existing) {
      map.set(assetId, {
        ...draft,
        assetId,
        firstObservedAt: nowIso,
        lastObservedAt: nowIso,
        relatedAssetIds: draft.relatedAssetIds ?? [],
        observationIds: [observationId],
        discoverySources: [...new Set(draft.discoverySources)],
        evidence: [...draft.evidence],
        classificationReasons: [...draft.classificationReasons],
        roles: [...draft.roles],
        conflicts: draft.conflicts ? [...draft.conflicts] : [],
      });
      continue;
    }

    existing.lastObservedAt = nowIso;
    if (!existing.observationIds.includes(observationId)) {
      existing.observationIds.push(observationId);
    }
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

    for (const k of SCALAR_CONFLICT_KEYS) {
      const a = existing[k];
      const b = draft[k];
      if (a !== undefined && b !== undefined && a !== b) {
        const msg = `${k}: "${a}" vs "${b}"`;
        existing.conflicts = [...new Set([...(existing.conflicts ?? []), msg])];
      }
    }

    const rank: Record<string, number> = {
      DIRECTLY_OBSERVED: 4,
      PARSED_FROM_CONFIGURATION: 3,
      /** Passive negotiated TLS is strong evidence but not a live probe. */
      PARSED_FROM_TELEMETRY: 3,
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
    // Prefer filling missing fields; do not overwrite conflicting scalars
    const fillKeys = [
      "algorithm",
      "algorithmFamily",
      "signatureAlgorithm",
      "negotiatedKeyExchange",
      "selectedKeyExchangeGroup",
      "certificatePublicKeyAlgorithm",
      "negotiatedSignatureScheme",
      "handshakeCompleteness",
      "parameterSet",
      "keySize",
      "protocol",
      "protocolVersion",
      "negotiatedCipher",
      "subject",
      "issuer",
      "serialNumber",
      "validFrom",
      "validTo",
      "fingerprintSha256",
      "publicKeyFingerprint",
      "endpoint",
      "sourceLocation",
      "environment",
      "owner",
      "detectionCategory",
    ] as const;
    for (const k of fillKeys) {
      if (draft[k] !== undefined && existing[k] === undefined) {
        Object.assign(existing, { [k]: draft[k] });
      }
    }
    // Certificate rotation on the same service: keep service identity; record prior fingerprints.
    if (
      draft.fingerprintSha256 &&
      existing.fingerprintSha256 &&
      draft.fingerprintSha256 !== existing.fingerprintSha256
    ) {
      const msg = `fingerprintSha256: "${existing.fingerprintSha256}" vs "${draft.fingerprintSha256}" (certificate association changed; service identity preserved)`;
      existing.conflicts = [...new Set([...(existing.conflicts ?? []), msg])];
      const prior = existing.metadata?.priorCertificateFingerprints;
      const list = prior ? prior.split(",").filter(Boolean) : [];
      if (!list.includes(existing.fingerprintSha256)) {
        list.push(existing.fingerprintSha256);
      }
      if (!list.includes(draft.fingerprintSha256)) {
        // Keep historical; current field updated only via fill when undefined —
        // here we deliberately keep the first-seen fingerprint on the scalar and
        // record both in metadata for audit.
      }
      existing.metadata = {
        ...(existing.metadata ?? {}),
        priorCertificateFingerprints: list.join(","),
        latestObservedCertificateFingerprint: draft.fingerprintSha256,
      };
    } else if (
      draft.fingerprintSha256 &&
      existing.fingerprintSha256 === undefined
    ) {
      existing.fingerprintSha256 = draft.fingerprintSha256;
    }
    if (
      draft.offeredKeyExchangeGroups !== undefined &&
      existing.offeredKeyExchangeGroups === undefined
    ) {
      existing.offeredKeyExchangeGroups = [...draft.offeredKeyExchangeGroups];
    } else if (
      draft.offeredKeyExchangeGroups?.length &&
      existing.offeredKeyExchangeGroups?.length
    ) {
      existing.offeredKeyExchangeGroups = [
        ...new Set([
          ...existing.offeredKeyExchangeGroups,
          ...draft.offeredKeyExchangeGroups,
        ]),
      ];
    }
    if (draft.san !== undefined && existing.san === undefined) {
      existing.san = draft.san;
    }
    if (draft.metadata !== undefined && existing.metadata === undefined) {
      existing.metadata = draft.metadata;
    } else if (draft.metadata && existing.metadata) {
      // Merge metadata without erasing established provenance keys
      existing.metadata = { ...draft.metadata, ...existing.metadata };
    }
    // Prefer non-weak detection categories when merging
    if (
      draft.detectionCategory &&
      (!existing.detectionCategory ||
        existing.detectionCategory === "COMMENT_MATCH" ||
        existing.detectionCategory === "STRING_LITERAL_MATCH")
    ) {
      if (
        draft.detectionCategory !== "COMMENT_MATCH" &&
        draft.detectionCategory !== "STRING_LITERAL_MATCH"
      ) {
        existing.detectionCategory = draft.detectionCategory;
      }
    }
    existing.migrationPriority = Math.max(
      existing.migrationPriority,
      draft.migrationPriority,
    );
    if (draft.signatureAlgorithm && !existing.signatureAlgorithm) {
      existing.signatureAlgorithm = draft.signatureAlgorithm;
    }
    if (draft.negotiatedCipher && !existing.negotiatedCipher) {
      existing.negotiatedCipher = draft.negotiatedCipher;
    }
  }

  return [...map.values()].sort((a, b) => a.assetId.localeCompare(b.assetId));
}

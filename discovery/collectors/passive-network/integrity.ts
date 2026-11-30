/**
 * Passive telemetry artifact integrity — hash at ingest, re-hash on verify.
 * SEM cryptographic semantics and artifact integrity are separate assurance properties.
 */

import { createHash } from "node:crypto";
import type { CryptographicAsset, DiscoveryRunResult } from "../../types";
import { readFileNoFollow, DiscoveryFsError } from "../../safe-fs";
import type {
  ArtifactIntegrityCheck,
  ArtifactIntegrityReport,
  ArtifactIntegrityStatus,
  NormalizedPassiveEvent,
  PassiveArtifactDigest,
  PassiveArtifactManifest,
  PassiveProvider,
} from "./types";

function sha256Buffer(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function classifyMismatch(
  expectedLen: number | undefined,
  currentLen: number,
): ArtifactIntegrityStatus {
  if (expectedLen !== undefined && currentLen < expectedLen) return "TRUNCATED";
  if (expectedLen !== undefined && currentLen !== expectedLen) return "SUBSTITUTED";
  return "MODIFIED";
}

/**
 * Build a deduplicated artifact digest manifest from ingested events.
 * Record-level provenance remains on each event; this binds paths → hashes.
 */
export function buildPassiveArtifactManifest(
  events: NormalizedPassiveEvent[],
  createdAt: string,
): PassiveArtifactManifest {
  const byPath = new Map<string, PassiveArtifactDigest>();
  for (const ev of events) {
    const path = ev.source.sourcePath;
    if (!path) continue;
    const hash = ev.source.sourceArtifactHash;
    if (!hash) continue;
    const existing = byPath.get(path);
    const recordId = ev.source.sourceRecordId ?? ev.eventId;
    if (!existing) {
      byPath.set(path, {
        sourcePath: path,
        sha256: hash,
        byteLength: ev.source.sourceArtifactByteLength ?? 0,
        ingestedAt: ev.source.ingestedAt,
        provider: ev.source.provider,
        recordIds: recordId ? [recordId] : [],
      });
    } else {
      if (recordId && !existing.recordIds.includes(recordId)) {
        existing.recordIds.push(recordId);
      }
      // Prefer non-zero byte length if later event carries it
      if (!existing.byteLength && ev.source.sourceArtifactByteLength) {
        existing.byteLength = ev.source.sourceArtifactByteLength;
      }
      // Conflicting hashes for same path within one ingest are recorded as first-wins;
      // verify will still compare the stored expected hash.
      void existing;
    }
  }
  return {
    kind: "pqc-migrate-passive-artifact-manifest",
    schemaVersion: "1.0.0",
    createdAt,
    digests: [...byPath.values()].sort((a, b) =>
      a.sourcePath.localeCompare(b.sourcePath),
    ),
  };
}

/**
 * Extract expected digests from a discovery inventory's passive assets.
 */
export function digestsFromInventory(
  inventory: DiscoveryRunResult | { assets: CryptographicAsset[] },
): PassiveArtifactDigest[] {
  const byPath = new Map<string, PassiveArtifactDigest>();
  for (const asset of inventory.assets) {
    const passive = asset.discoverySources.some((s) =>
      s.startsWith("passive-network"),
    );
    if (!passive) continue;
    for (const ev of asset.evidence) {
      const path = ev.sourceReference;
      const hash =
        ev.contentFingerprint || asset.metadata?.sourceArtifactHash || "";
      if (!path || !hash) continue;
      const byteLength = Number(asset.metadata?.sourceArtifactByteLength ?? 0);
      const provider = (asset.metadata?.passiveProvider ??
        "unknown") as PassiveProvider;
      const existing = byPath.get(path);
      if (!existing) {
        byPath.set(path, {
          sourcePath: path,
          sha256: hash,
          byteLength: Number.isFinite(byteLength) ? byteLength : 0,
          ingestedAt: ev.observedAt,
          provider,
          recordIds: [],
        });
      }
    }
    // Also use metadata path/hash when evidence sourceReference is present
    const metaHash = asset.metadata?.sourceArtifactHash;
    const metaPath = asset.evidence[0]?.sourceReference;
    if (metaHash && metaPath && !byPath.has(metaPath)) {
      byPath.set(metaPath, {
        sourcePath: metaPath,
        sha256: metaHash,
        byteLength: Number(asset.metadata?.sourceArtifactByteLength ?? 0) || 0,
        ingestedAt: asset.lastObservedAt,
        provider: (asset.metadata?.passiveProvider ?? "unknown") as PassiveProvider,
        recordIds: [],
      });
    }
  }
  return [...byPath.values()];
}

async function hashPath(
  sourcePath: string,
  maxBytes: number,
): Promise<
  | { ok: true; sha256: string; byteLength: number }
  | { ok: false; status: ArtifactIntegrityStatus; detail: string }
> {
  if (!sourcePath) {
    return { ok: false, status: "PATH_MISSING", detail: "Empty source path." };
  }
  try {
    const buf = (await readFileNoFollow(sourcePath, { maxBytes })) as Buffer;
    return { ok: true, sha256: sha256Buffer(buf), byteLength: buf.length };
  } catch (err) {
    if (err instanceof DiscoveryFsError) {
      if (err.code === "SYMLINK_REFUSED") {
        return {
          ok: false,
          status: "SYMLINK_REFUSED",
          detail: "Refused to follow symlink leaf while re-hashing.",
        };
      }
      if (err.code === "FILE_TOO_LARGE") {
        return {
          ok: false,
          status: "UNREADABLE",
          detail: "File exceeds verification maxBytes bound.",
        };
      }
    }
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      return {
        ok: false,
        status: "MISSING",
        detail: "Source artifact path no longer exists.",
      };
    }
    return {
      ok: false,
      status: "UNREADABLE",
      detail: err instanceof Error ? err.message : String(err),
    };
  }
}

/**
 * Re-hash each expected digest and classify integrity outcomes.
 */
export async function verifyPassiveArtifactDigests(
  digests: PassiveArtifactDigest[],
  options?: { maxFileBytes?: number; checkedAt?: string },
): Promise<ArtifactIntegrityReport> {
  const checkedAt = options?.checkedAt ?? new Date().toISOString();
  const maxFileBytes = options?.maxFileBytes ?? 32 * 1024 * 1024;
  const checks: ArtifactIntegrityCheck[] = [];

  for (const d of digests) {
    if (!d.sha256) {
      checks.push({
        sourcePath: d.sourcePath,
        expectedSha256: d.sha256,
        expectedByteLength: d.byteLength,
        status: "HASH_MISSING",
        checkedAt,
        detail: "No expected SHA-256 recorded for this artifact.",
        recordIds: d.recordIds,
      });
      continue;
    }
    const current = await hashPath(d.sourcePath, maxFileBytes);
    if (!current.ok) {
      checks.push({
        sourcePath: d.sourcePath,
        expectedSha256: d.sha256,
        expectedByteLength: d.byteLength || undefined,
        status: current.status,
        checkedAt,
        detail: current.detail,
        recordIds: d.recordIds,
      });
      continue;
    }
    if (current.sha256 === d.sha256) {
      checks.push({
        sourcePath: d.sourcePath,
        expectedSha256: d.sha256,
        expectedByteLength: d.byteLength || undefined,
        currentSha256: current.sha256,
        currentByteLength: current.byteLength,
        status: "INTACT",
        checkedAt,
        detail: "Re-hashed artifact matches ingestion digest.",
        recordIds: d.recordIds,
      });
    } else {
      const status = classifyMismatch(
        d.byteLength > 0 ? d.byteLength : undefined,
        current.byteLength,
      );
      checks.push({
        sourcePath: d.sourcePath,
        expectedSha256: d.sha256,
        expectedByteLength: d.byteLength || undefined,
        currentSha256: current.sha256,
        currentByteLength: current.byteLength,
        status,
        checkedAt,
        detail:
          status === "TRUNCATED"
            ? "Artifact shorter than at ingestion and SHA-256 differs (truncated or replaced with shorter content)."
            : status === "SUBSTITUTED"
              ? "Artifact byte length and SHA-256 both differ from ingestion (replaced/substituted content)."
              : "Artifact SHA-256 differs from ingestion digest (modified or replaced).",
        recordIds: d.recordIds,
      });
    }
  }

  const summary = {
    intact: 0,
    missing: 0,
    modified: 0,
    truncated: 0,
    substituted: 0,
    unreadable: 0,
    other: 0,
    total: checks.length,
  };
  for (const c of checks) {
    switch (c.status) {
      case "INTACT":
        summary.intact += 1;
        break;
      case "MISSING":
        summary.missing += 1;
        break;
      case "MODIFIED":
        summary.modified += 1;
        break;
      case "TRUNCATED":
        summary.truncated += 1;
        break;
      case "SUBSTITUTED":
        summary.substituted += 1;
        break;
      case "UNREADABLE":
      case "SYMLINK_REFUSED":
        summary.unreadable += 1;
        break;
      default:
        summary.other += 1;
    }
  }

  return {
    kind: "pqc-migrate-passive-artifact-integrity",
    schemaVersion: "1.0.0",
    checkedAt,
    checks,
    summary,
    allIntact: summary.total > 0 && summary.intact === summary.total,
  };
}

export async function verifyPassiveArtifactManifest(
  manifest: PassiveArtifactManifest,
  options?: { maxFileBytes?: number; checkedAt?: string },
): Promise<ArtifactIntegrityReport> {
  return verifyPassiveArtifactDigests(manifest.digests, options);
}

export async function verifyPassiveInventoryArtifacts(
  inventory: DiscoveryRunResult | { assets: CryptographicAsset[] },
  options?: { maxFileBytes?: number; checkedAt?: string },
): Promise<ArtifactIntegrityReport> {
  return verifyPassiveArtifactDigests(digestsFromInventory(inventory), options);
}

/**
 * TOCTOU-safe verified artifact snapshots for the exposure decision trust path.
 *
 * Pattern: read bytes once → hash those bytes → decision consumers use the
 * same Buffer (or its digest), never a second open of a mutable path.
 *
 * A matching digest proves consistency with a recorded hash — not sensor
 * authenticity, completeness, or scientific validity (PASS-ADV-15 boundary).
 *
 * TB-REV-01: exposure assessment must re-verify via these helpers (or equivalent
 * re-hash). Caller-supplied status labels alone are never authoritative.
 */

import { createHash } from "node:crypto";
import {
  DiscoveryFsError,
  readFileNoFollow,
  readFileNoFollowSync,
} from "../../safe-fs";
import type { ArtifactIntegrityStatus } from "./types";

export interface VerifiedArtifactSnapshot {
  kind: "pqc-migrate-verified-artifact-snapshot";
  schemaVersion: "1.0.0";
  sourcePath: string;
  /** Exact bytes that were hashed — immutable for consumers of this object. */
  bytes: Buffer;
  sha256: string;
  byteLength: number;
  verifiedAt: string;
  /** Status relative to an expected digest when one was supplied. */
  status: ArtifactIntegrityStatus;
  expectedSha256?: string;
  expectedByteLength?: number;
  detail: string;
}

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

function snapshotFromOpenError(
  sourcePath: string,
  err: unknown,
  options?: {
    expectedSha256?: string;
    expectedByteLength?: number;
    verifiedAt?: string;
  },
): VerifiedArtifactSnapshot {
  const verifiedAt = options?.verifiedAt ?? new Date().toISOString();
  if (err instanceof DiscoveryFsError && err.code === "SYMLINK_REFUSED") {
    return {
      kind: "pqc-migrate-verified-artifact-snapshot",
      schemaVersion: "1.0.0",
      sourcePath,
      bytes: Buffer.alloc(0),
      sha256: "",
      byteLength: 0,
      verifiedAt,
      status: "SYMLINK_REFUSED",
      expectedSha256: options?.expectedSha256,
      expectedByteLength: options?.expectedByteLength,
      detail: "Refused to follow symlink while creating verified snapshot.",
    };
  }
  const code = (err as NodeJS.ErrnoException).code;
  if (code === "ENOENT") {
    return {
      kind: "pqc-migrate-verified-artifact-snapshot",
      schemaVersion: "1.0.0",
      sourcePath,
      bytes: Buffer.alloc(0),
      sha256: "",
      byteLength: 0,
      verifiedAt,
      status: "MISSING",
      expectedSha256: options?.expectedSha256,
      expectedByteLength: options?.expectedByteLength,
      detail: "Source artifact path does not exist.",
    };
  }
  return {
    kind: "pqc-migrate-verified-artifact-snapshot",
    schemaVersion: "1.0.0",
    sourcePath,
    bytes: Buffer.alloc(0),
    sha256: "",
    byteLength: 0,
    verifiedAt,
    status: "UNREADABLE",
    expectedSha256: options?.expectedSha256,
    expectedByteLength: options?.expectedByteLength,
    detail: err instanceof Error ? err.message : String(err),
  };
}

function buildSnapshotFromBytes(
  sourcePath: string,
  bytes: Buffer,
  options?: {
    expectedSha256?: string;
    expectedByteLength?: number;
    verifiedAt?: string;
  },
): VerifiedArtifactSnapshot {
  const verifiedAt = options?.verifiedAt ?? new Date().toISOString();
  const sha256 = sha256Buffer(bytes);
  const expected = options?.expectedSha256;
  if (!expected) {
    return {
      kind: "pqc-migrate-verified-artifact-snapshot",
      schemaVersion: "1.0.0",
      sourcePath,
      bytes,
      sha256,
      byteLength: bytes.length,
      verifiedAt,
      status: "HASH_MISSING",
      expectedByteLength: options?.expectedByteLength,
      detail:
        "Snapshot hashed opened bytes, but no expected digest was supplied for trust comparison.",
    };
  }
  if (sha256 === expected) {
    return {
      kind: "pqc-migrate-verified-artifact-snapshot",
      schemaVersion: "1.0.0",
      sourcePath,
      bytes,
      sha256,
      byteLength: bytes.length,
      verifiedAt,
      status: "INTACT",
      expectedSha256: expected,
      expectedByteLength: options?.expectedByteLength,
      detail: "Opened bytes match expected ingestion digest.",
    };
  }
  const status = classifyMismatch(options?.expectedByteLength, bytes.length);
  return {
    kind: "pqc-migrate-verified-artifact-snapshot",
    schemaVersion: "1.0.0",
    sourcePath,
    bytes,
    sha256,
    byteLength: bytes.length,
    verifiedAt,
    status,
    expectedSha256: expected,
    expectedByteLength: options?.expectedByteLength,
    detail:
      status === "TRUNCATED"
        ? "Opened bytes shorter than expected and digest differs."
        : status === "SUBSTITUTED"
          ? "Opened byte length and digest both differ from expected."
          : "Opened bytes digest differs from expected (modified).",
  };
}

/**
 * Synchronous authoritative open+hash for exposure assessment (TB-REV-01).
 * Caller-supplied status strings are never used — only this re-hash result.
 */
export function createVerifiedArtifactSnapshotSync(
  sourcePath: string,
  options?: {
    maxBytes?: number;
    expectedSha256?: string;
    expectedByteLength?: number;
    verifiedAt?: string;
  },
): VerifiedArtifactSnapshot {
  const verifiedAt = options?.verifiedAt ?? new Date().toISOString();
  const maxBytes = options?.maxBytes ?? 32 * 1024 * 1024;

  if (!sourcePath) {
    return {
      kind: "pqc-migrate-verified-artifact-snapshot",
      schemaVersion: "1.0.0",
      sourcePath: "",
      bytes: Buffer.alloc(0),
      sha256: "",
      byteLength: 0,
      verifiedAt,
      status: "PATH_MISSING",
      expectedSha256: options?.expectedSha256,
      expectedByteLength: options?.expectedByteLength,
      detail: "Empty source path.",
    };
  }

  try {
    const bytes = readFileNoFollowSync(sourcePath, { maxBytes }) as Buffer;
    return buildSnapshotFromBytes(sourcePath, bytes, options);
  } catch (err) {
    return snapshotFromOpenError(sourcePath, err, options);
  }
}

/**
 * Open (no-follow), read, and hash in one step. Downstream must consume
 * `snapshot.bytes` / `snapshot.sha256` — not re-read `sourcePath`.
 */
export async function createVerifiedArtifactSnapshot(
  sourcePath: string,
  options?: {
    maxBytes?: number;
    expectedSha256?: string;
    expectedByteLength?: number;
    verifiedAt?: string;
  },
): Promise<VerifiedArtifactSnapshot> {
  const verifiedAt = options?.verifiedAt ?? new Date().toISOString();
  const maxBytes = options?.maxBytes ?? 32 * 1024 * 1024;

  if (!sourcePath) {
    return createVerifiedArtifactSnapshotSync(sourcePath, {
      ...options,
      verifiedAt,
    });
  }

  try {
    const bytes = (await readFileNoFollow(sourcePath, { maxBytes })) as Buffer;
    return buildSnapshotFromBytes(sourcePath, bytes, { ...options, verifiedAt });
  } catch (err) {
    return snapshotFromOpenError(sourcePath, err, { ...options, verifiedAt });
  }
}

/**
 * Re-hash the snapshot buffer (not the path) and confirm it still matches.
 * Detects accidental mutation of the in-memory Buffer after verification.
 */
export function assertSnapshotDigestIntact(
  snapshot: VerifiedArtifactSnapshot,
): { ok: boolean; detail: string } {
  const recomputed = sha256Buffer(snapshot.bytes);
  if (recomputed !== snapshot.sha256) {
    return {
      ok: false,
      detail:
        "Snapshot buffer was mutated after verification — digest no longer matches recorded sha256.",
    };
  }
  if (snapshot.status === "INTACT" && snapshot.expectedSha256) {
    if (recomputed !== snapshot.expectedSha256) {
      return {
        ok: false,
        detail: "Snapshot digest no longer matches expectedSha256.",
      };
    }
  }
  return { ok: true, detail: "Snapshot buffer digest intact." };
}

/**
 * Build a content-addressed trust handle from a verified intact snapshot.
 * Callers must not treat non-INTACT snapshots as decision evidence.
 */
export function trustHandleFromSnapshot(snapshot: VerifiedArtifactSnapshot): {
  sourcePath: string;
  sha256: string;
  byteLength: number;
  status: ArtifactIntegrityStatus;
  trusted: boolean;
  verifiedAt: string;
} {
  return {
    sourcePath: snapshot.sourcePath,
    sha256: snapshot.sha256,
    byteLength: snapshot.byteLength,
    status: snapshot.status,
    trusted: snapshot.status === "INTACT",
    verifiedAt: snapshot.verifiedAt,
  };
}

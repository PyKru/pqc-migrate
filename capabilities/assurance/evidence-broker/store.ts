/**
 * Content-addressed immutable evidence objects under broker custody.
 *
 * SoT after CRI-TRANSFORM-01-B71 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/evidence-broker/store.ts` (compat re-export retained).
 * Does not weaken evidence isolation / identity / auth or rewrite verdicts.
 */
import { createHash, randomUUID } from "node:crypto";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  openSync,
  closeSync,
  fsyncSync,
  renameSync,
  readFileSync,
  writeFileSync,
  writeSync,
  unlinkSync,
  copyFileSync,
  realpathSync,
} from "node:fs";
import path from "node:path";
import type { EvidenceManifest } from "./types";

const MAX_DEFAULT = 32 * 1024 * 1024;

export function sha256Hex(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

function atomicWrite(filePath: string, data: Buffer | string, mode = 0o400): void {
  const dir = path.dirname(filePath);
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = path.join(dir, `.tmp-${randomUUID()}`);
  const fd = openSync(tmp, "wx", 0o600);
  try {
    writeSync(fd, typeof data === "string" ? Buffer.from(data) : data);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(tmp, filePath);
  chmodSync(filePath, mode);
}

export class EvidenceObjectStore {
  readonly rootDir: string;
  readonly objectsDir: string;
  readonly manifestsDir: string;
  readonly stagingDir: string;
  readonly maxStageBytes: number;

  constructor(rootDir: string, maxStageBytes = MAX_DEFAULT) {
    this.rootDir = path.resolve(rootDir);
    this.objectsDir = path.join(this.rootDir, "objects");
    this.manifestsDir = path.join(this.rootDir, "manifests");
    this.stagingDir = path.join(this.rootDir, "staging");
    this.maxStageBytes = maxStageBytes;
    for (const d of [this.objectsDir, this.manifestsDir, this.stagingDir]) {
      mkdirSync(d, { recursive: true, mode: 0o700 });
    }
  }

  private assertInsideRoot(candidate: string): string {
    const realRoot = realpathSync(this.rootDir);
    let real: string;
    try {
      real = realpathSync(candidate);
    } catch {
      // For new paths, resolve parent
      real = path.resolve(candidate);
    }
    if (!real.startsWith(realRoot + path.sep) && real !== realRoot) {
      throw Object.assign(new Error("path escapes evidence root"), {
        code: "FORBIDDEN_PATH",
      });
    }
    return real;
  }

  stageFromPath(stagingPath: string, contentType?: string): {
    stagingId: string;
    digest: string;
    byteLength: number;
  } {
    const abs = path.resolve(stagingPath);
    if (!existsSync(abs)) {
      throw Object.assign(new Error("staging path missing"), { code: "NOT_FOUND" });
    }
    const bytes = readFileSync(abs);
    if (bytes.length > this.maxStageBytes) {
      throw Object.assign(new Error("staging payload too large"), {
        code: "TOO_LARGE",
      });
    }
    const digest = sha256Hex(bytes);
    const stagingId = `stg-${randomUUID()}`;
    const dest = path.join(this.stagingDir, stagingId);
    this.assertInsideRoot(dest);
    atomicWrite(dest, bytes, 0o600);
    writeFileSync(
      dest + ".meta.json",
      JSON.stringify({ stagingId, digest, byteLength: bytes.length, contentType }),
      { mode: 0o600 },
    );
    return { stagingId, digest, byteLength: bytes.length };
  }

  commit(stagingId: string, expectedDigest?: string): EvidenceManifest {
    if (!/^stg-[0-9a-f-]{36}$/i.test(stagingId)) {
      throw Object.assign(new Error("invalid stagingId"), {
        code: "INVALID_ARGUMENT",
      });
    }
    const staged = path.join(this.stagingDir, stagingId);
    this.assertInsideRoot(staged);
    if (!existsSync(staged)) {
      throw Object.assign(new Error("stagingId not found"), { code: "NOT_FOUND" });
    }
    const bytes = readFileSync(staged);
    const digest = sha256Hex(bytes);
    if (expectedDigest && expectedDigest !== digest) {
      throw Object.assign(new Error("digest mismatch on commit"), {
        code: "INTEGRITY",
      });
    }
    const evidenceId = `evd-${digest.slice(0, 32)}`;
    const objectPath = path.join(this.objectsDir, digest.slice(0, 2), digest);
    this.assertInsideRoot(objectPath);
    if (existsSync(objectPath)) {
      const existing = readFileSync(objectPath);
      if (sha256Hex(existing) !== digest) {
        throw Object.assign(new Error("content-address collision"), {
          code: "COLLISION",
        });
      }
      // idempotent commit of same bytes
    } else {
      mkdirSync(path.dirname(objectPath), { recursive: true, mode: 0o700 });
      atomicWrite(objectPath, bytes, 0o400); // immutable for non-owner writes; owner can still chmod — broker UID boundary is the real protection
    }
    const manifest: EvidenceManifest = {
      schemaVersion: 1,
      evidenceId,
      digestAlgorithm: "SHA-256",
      digest,
      byteLength: bytes.length,
      committedAt: new Date().toISOString(),
      objectPath,
      immutable: true,
    };
    const metaPath = path.join(this.manifestsDir, `${evidenceId}.json`);
    if (!existsSync(metaPath)) {
      atomicWrite(metaPath, Buffer.from(JSON.stringify(manifest, null, 2)), 0o400);
    }
    try {
      unlinkSync(staged);
      unlinkSync(staged + ".meta.json");
    } catch {
      /* ignore */
    }
    return manifest;
  }

  getManifest(evidenceId: string): EvidenceManifest {
    if (!/^evd-[0-9a-f]{32}$/i.test(evidenceId)) {
      throw Object.assign(new Error("invalid evidenceId"), {
        code: "INVALID_ARGUMENT",
      });
    }
    const metaPath = path.join(this.manifestsDir, `${evidenceId}.json`);
    this.assertInsideRoot(metaPath);
    if (!existsSync(metaPath)) {
      throw Object.assign(new Error("evidence not found"), { code: "NOT_FOUND" });
    }
    return JSON.parse(readFileSync(metaPath, "utf8")) as EvidenceManifest;
  }

  verify(evidenceId: string, expectedDigest: string): EvidenceManifest {
    const m = this.getManifest(evidenceId);
    const bytes = readFileSync(m.objectPath);
    const observed = sha256Hex(bytes);
    if (observed !== m.digest || observed !== expectedDigest) {
      throw Object.assign(new Error("evidence digest mismatch"), {
        code: "INTEGRITY",
      });
    }
    return m;
  }

  openVerifiedSnapshot(
    evidenceId: string,
    maxInlineBytes = 2 * 1024 * 1024,
  ): {
    evidenceId: string;
    digest: string;
    byteLength: number;
    bytes?: Buffer;
    snapshotPath?: string;
    immutable: true;
  } {
    const m = this.getManifest(evidenceId);
    const bytes = readFileSync(m.objectPath);
    const observed = sha256Hex(bytes);
    if (observed !== m.digest) {
      throw Object.assign(new Error("snapshot integrity failure"), {
        code: "INTEGRITY",
      });
    }
    if (bytes.length <= maxInlineBytes) {
      return {
        evidenceId,
        digest: observed,
        byteLength: bytes.length,
        bytes,
        immutable: true,
      };
    }
    // Copy to ephemeral read-only snapshot path under broker root
    const snap = path.join(
      this.rootDir,
      "snapshots",
      `${evidenceId}-${observed.slice(0, 16)}`,
    );
    mkdirSync(path.dirname(snap), { recursive: true, mode: 0o700 });
    if (!existsSync(snap)) {
      copyFileSync(m.objectPath, snap);
      chmodSync(snap, 0o400);
    }
    return {
      evidenceId,
      digest: observed,
      byteLength: bytes.length,
      snapshotPath: snap,
      immutable: true,
    };
  }
}

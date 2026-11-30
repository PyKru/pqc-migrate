/**
 * Durable on-disk store for migration assurance runs.
 * Secrets (keyring) live only under private/; never copied into evidence exports.
 */
import {
  closeSync,
  existsSync,
  fsyncSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
  writeSync,
  accessSync,
  constants as fsConstants,
  readSync,
  fstatSync,
} from "node:fs";
import path from "node:path";
import { createHash, randomUUID } from "node:crypto";
import type { HybridKeyring } from "../../core/crypto";
import type { MigrationCheckpoint } from "../rollback";
import type {
  AssuranceOperationEvidence,
  AssuranceRunManifest,
} from "./types";
import { PACKAGE_VERSION_PIN } from "./types";
import {
  AssurancePathError,
  assertNotSymlink,
  assertRealDirectory,
  assertStoreBoundary,
  containedArtifactPath,
  openCreateNoFollowFlags,
  openDirectoryNoFollowFd,
  openReadNoFollowFlags,
  prepareContainedStoreDir,
} from "./paths";

export class CorruptCheckpointError extends Error {
  readonly code = "CORRUPT_CHECKPOINT" as const;
  constructor(message: string) {
    super(message);
    this.name = "CorruptCheckpointError";
  }
}

export class AssurancePermissionError extends Error {
  readonly code = "ASSURANCE_PERMISSION" as const;
  constructor(message: string) {
    super(message);
    this.name = "AssurancePermissionError";
  }
}

export function assuranceRoot(base?: string): string {
  return path.resolve(
    base ??
      process.env.PQC_ASSURANCE_DIR ??
      path.join(process.cwd(), ".pqc-migrate/assurance"),
  );
}

export function createAssuranceRunDir(options?: {
  root?: string;
  runId?: string;
}): { runId: string; storePath: string } {
  const root = assuranceRoot(options?.root);
  return prepareContainedStoreDir(root, options?.runId ?? randomUUID());
}

/**
 * Atomic replace: write temp (O_EXCL|O_NOFOLLOW) → fsync → rename.
 * Refuses symlink destinations; re-validates parent directory immediately
 * before rename so a swapped symlink cannot redirect the write.
 */
export function atomicWrite(filePath: string, body: string, mode = 0o600) {
  const dir = path.dirname(filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
  }
  assertRealDirectory(dir, "atomicWrite parent");

  const tmp = `${filePath}.tmp.${process.pid}.${randomUUID().slice(0, 8)}`;
  // Refuse writing through a pre-placed temp symlink.
  assertNotSymlink(tmp, "atomicWrite temp");
  let fd: number;
  try {
    fd = openSync(tmp, openCreateNoFollowFlags(), mode);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "EEXIST") {
      throw new AssurancePathError(
        "atomicWrite temp path collision or symlink",
        "UNSAFE_FILESYSTEM_STATE",
      );
    }
    throw err;
  }
  try {
    writeSync(fd, body, undefined, "utf8");
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }

  // TOCTOU: re-check parent + destination immediately before rename.
  assertRealDirectory(dir, "atomicWrite parent before rename");
  try {
    const destStat = lstatSync(filePath);
    if (destStat.isSymbolicLink()) {
      try {
        unlinkSync(tmp);
      } catch {
        /* best-effort */
      }
      throw new AssurancePathError(
        "refusing to replace symlink destination",
        "SYMLINK_DETECTED",
      );
    }
  } catch (err) {
    if (err instanceof AssurancePathError) throw err;
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
  }

  renameSync(tmp, filePath);

  // Destination must not be a symlink after rename (rename replaces the link
  // inode on POSIX; still verify identity).
  assertNotSymlink(filePath, "atomicWrite result");

  try {
    // Same O_NOFOLLOW|O_DIRECTORY fd used for fsync (CodeQL TOCTOU).
    const dirFd = openDirectoryNoFollowFd(dir);
    if (dirFd >= 0) {
      try {
        fsyncSync(dirFd);
      } finally {
        closeSync(dirFd);
      }
    }
  } catch {
    /* some FS deny directory fsync — rename already happened */
  }
}

/** Read a file without following a symlink at the leaf. */
export function readFileNoFollow(filePath: string): Buffer {
  assertNotSymlink(filePath, "read");
  const fd = openSync(filePath, openReadNoFollowFlags());
  try {
    const st = fstatSync(fd);
    const buf = Buffer.alloc(st.size);
    let off = 0;
    while (off < st.size) {
      const n = readSync(fd, buf, off, st.size - off, off);
      if (n <= 0) break;
      off += n;
    }
    return buf.subarray(0, off);
  } finally {
    closeSync(fd);
  }
}

/** Simulate an interrupted non-atomic write (truncated / torn file). */
export function writeTornFile(filePath: string, partialBody: string): void {
  const dir = path.dirname(filePath);
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
  }
  assertRealDirectory(dir, "torn write parent");
  assertNotSymlink(filePath, "torn write target");
  writeFileSync(filePath, partialBody, { mode: 0o600 });
}

export function listTempArtifacts(storePath: string): string[] {
  if (!existsSync(storePath)) return [];
  assertStoreBoundary(storePath);
  return readdirSync(storePath).filter((n) => n.includes(".tmp."));
}

export function cleanupTempArtifacts(storePath: string): string[] {
  const resolved = assertStoreBoundary(storePath);
  const temps = listTempArtifacts(resolved);
  for (const name of temps) {
    try {
      const p = path.join(resolved, name);
      assertNotSymlink(p, "temp artifact");
      unlinkSync(p);
    } catch {
      /* ignore */
    }
  }
  return temps;
}

export function assertStoreWritable(storePath: string): void {
  const resolved = assertStoreBoundary(storePath);
  try {
    accessSync(resolved, fsConstants.R_OK | fsConstants.W_OK);
    accessSync(
      path.join(resolved, "private"),
      fsConstants.R_OK | fsConstants.W_OK,
    );
  } catch (err) {
    if (err instanceof AssurancePathError) throw err;
    throw new AssurancePermissionError(
      `Store not writable (${err instanceof Error ? err.message : String(err)})`,
    );
  }
}

export function rawFileSha256(filePath: string): string {
  assertNotSymlink(filePath, "hash target");
  return createHash("sha256").update(readFileNoFollow(filePath)).digest("hex");
}

export function writePrivateKeyring(
  storePath: string,
  keyring: HybridKeyring,
): void {
  const target = containedArtifactPath(storePath, path.join("private", "keyring.json"));
  atomicWrite(target, JSON.stringify(keyring, null, 2), 0o600);
}

export function readPrivateKeyring(storePath: string): HybridKeyring {
  const p = containedArtifactPath(storePath, path.join("private", "keyring.json"));
  return JSON.parse(readFileNoFollow(p).toString("utf8")) as HybridKeyring;
}

export function writeCheckpoint(
  storePath: string,
  checkpoint: MigrationCheckpoint,
): void {
  const target = containedArtifactPath(storePath, "checkpoint.json");
  atomicWrite(target, JSON.stringify(checkpoint, null, 2));
}

export function readCheckpoint(storePath: string): MigrationCheckpoint | null {
  const p = path.join(assertStoreBoundary(storePath), "checkpoint.json");
  if (!existsSync(p)) return null;
  assertNotSymlink(p, "checkpoint.json");
  return parseCheckpointFile(p);
}

export function parseCheckpointFile(filePath: string): MigrationCheckpoint {
  let raw: string;
  try {
    assertNotSymlink(filePath, "checkpoint");
    raw = readFileNoFollow(filePath).toString("utf8");
  } catch (err) {
    if (err instanceof AssurancePathError) throw err;
    throw new CorruptCheckpointError(
      `Cannot read checkpoint: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new CorruptCheckpointError(
      "Checkpoint JSON is truncated or corrupt (parse failed)",
    );
  }
  if (!parsed || typeof parsed !== "object") {
    throw new CorruptCheckpointError("Checkpoint is not an object");
  }
  const cp = parsed as Partial<MigrationCheckpoint>;
  if (!cp.id || !cp.legacyBlob || !cp.plaintextHash || !cp.phaseBefore) {
    throw new CorruptCheckpointError(
      "Checkpoint missing required fields (id/legacyBlob/plaintextHash/phaseBefore)",
    );
  }
  if (!cp.legacyBlob.ciphertext || cp.legacyBlob.padding !== "oaep-sha256") {
    throw new CorruptCheckpointError("Checkpoint legacyBlob is invalid");
  }
  return cp as MigrationCheckpoint;
}

export function writeEvidence(
  storePath: string,
  evidence: AssuranceOperationEvidence,
): void {
  const target = containedArtifactPath(storePath, "evidence.json");
  atomicWrite(target, JSON.stringify(evidence, null, 2));
}

export function readEvidence(storePath: string): AssuranceOperationEvidence {
  const p = containedArtifactPath(storePath, "evidence.json");
  return JSON.parse(
    readFileNoFollow(p).toString("utf8"),
  ) as AssuranceOperationEvidence;
}

export function writeManifest(
  storePath: string,
  manifest: AssuranceRunManifest,
): void {
  const target = containedArtifactPath(storePath, "manifest.json");
  atomicWrite(target, JSON.stringify(manifest, null, 2));
}

export function readManifest(storePath: string): AssuranceRunManifest {
  const p = containedArtifactPath(storePath, "manifest.json");
  return JSON.parse(
    readFileNoFollow(p).toString("utf8"),
  ) as AssuranceRunManifest;
}

export function buildManifest(options: {
  storePath: string;
  runId: string;
  operationId: string;
  createdAt: string;
  stagesCompleted: AssuranceRunManifest["stagesCompleted"];
  lastDurableStage: AssuranceRunManifest["lastDurableStage"];
  status: AssuranceRunManifest["status"];
  evidenceContentSha256: string;
  subjectBinding: AssuranceRunManifest["subjectBinding"];
}): AssuranceRunManifest {
  const storePath = assertStoreBoundary(options.storePath);
  const evidencePath = containedArtifactPath(storePath, "evidence.json");
  const artifactHashes: AssuranceRunManifest["artifactHashes"] = {
    "evidence.json": rawFileSha256(evidencePath),
  };
  const checkpointPath = path.join(storePath, "checkpoint.json");
  if (existsSync(checkpointPath)) {
    assertNotSymlink(checkpointPath, "checkpoint.json");
    artifactHashes["checkpoint.json"] = rawFileSha256(checkpointPath);
  }
  const manifest: AssuranceRunManifest = {
    kind: "migration-assurance-run",
    schemaVersion: "1.0.0",
    packageVersion: PACKAGE_VERSION_PIN,
    runId: options.runId,
    operationId: options.operationId,
    createdAt: options.createdAt,
    storePath: options.storePath,
    stagesCompleted: options.stagesCompleted,
    lastDurableStage: options.lastDurableStage,
    status: options.status,
    artifactHashes,
    evidenceContentSha256: options.evidenceContentSha256,
    subjectBinding: options.subjectBinding,
    secretsExported: false,
  };
  writeManifest(storePath, manifest);
  return manifest;
}

export function wipePrivate(storePath: string): void {
  const resolved = assertStoreBoundary(storePath);
  const priv = path.join(resolved, "private");
  if (existsSync(priv)) {
    assertRealDirectory(priv, "private");
    rmSync(priv, { recursive: true, force: true });
  }
}

export function assertNoSecretsInExport(text: string): void {
  if (
    /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY|secretKeyB64|"sharedSecret"|"privateKeyPem"/i.test(
      text,
    )
  ) {
    throw new Error("Refusing to export assurance artifact containing secrets");
  }
}

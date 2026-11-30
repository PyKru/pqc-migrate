/**
 * Durable on-disk store for migration assurance runs.
 * Secrets (keyring) live only under private/; never copied into evidence exports.
 */
import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync,
  writeSync,
  accessSync,
  constants as fsConstants,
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
import { assertSafeRunId, containedStorePath } from "./paths";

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
  const runId = assertSafeRunId(options?.runId ?? randomUUID());
  const storePath = containedStorePath(root, runId);
  mkdirSync(path.join(storePath, "private"), { recursive: true, mode: 0o700 });
  mkdirSync(storePath, { recursive: true, mode: 0o700 });
  return { runId, storePath };
}

/**
 * Atomic replace: write temp → fsync → rename over target.
 * Survives process death after rename; temp leftovers are detectable.
 */
export function atomicWrite(filePath: string, body: string, mode = 0o600) {
  mkdirSync(path.dirname(filePath), { recursive: true, mode: 0o700 });
  const tmp = `${filePath}.tmp.${process.pid}.${randomUUID().slice(0, 8)}`;
  const fd = openSync(tmp, "w", mode);
  try {
    writeSync(fd, body, undefined, "utf8");
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(tmp, filePath);
  // Best-effort fsync of directory entry (POSIX durability).
  try {
    const dirFd = openSync(path.dirname(filePath), "r");
    try {
      fsyncSync(dirFd);
    } finally {
      closeSync(dirFd);
    }
  } catch {
    /* some FS deny directory fsync — rename already happened */
  }
}

/** Simulate an interrupted non-atomic write (truncated / torn file). */
export function writeTornFile(filePath: string, partialBody: string): void {
  mkdirSync(path.dirname(filePath), { recursive: true, mode: 0o700 });
  writeFileSync(filePath, partialBody, { mode: 0o600 });
}

export function listTempArtifacts(storePath: string): string[] {
  if (!existsSync(storePath)) return [];
  return readdirSync(storePath).filter((n) => n.includes(".tmp."));
}

export function cleanupTempArtifacts(storePath: string): string[] {
  const temps = listTempArtifacts(storePath);
  for (const name of temps) {
    try {
      unlinkSync(path.join(storePath, name));
    } catch {
      /* ignore */
    }
  }
  return temps;
}

export function assertStoreWritable(storePath: string): void {
  try {
    accessSync(storePath, fsConstants.R_OK | fsConstants.W_OK);
    accessSync(path.join(storePath, "private"), fsConstants.R_OK | fsConstants.W_OK);
  } catch (err) {
    throw new AssurancePermissionError(
      `Store not writable: ${storePath} (${err instanceof Error ? err.message : String(err)})`,
    );
  }
}

export function rawFileSha256(filePath: string): string {
  return createHash("sha256").update(readFileSync(filePath)).digest("hex");
}

export function writePrivateKeyring(
  storePath: string,
  keyring: HybridKeyring,
): void {
  atomicWrite(
    path.join(storePath, "private", "keyring.json"),
    JSON.stringify(keyring, null, 2),
    0o600,
  );
}

export function readPrivateKeyring(storePath: string): HybridKeyring {
  return JSON.parse(
    readFileSync(path.join(storePath, "private", "keyring.json"), "utf8"),
  ) as HybridKeyring;
}

export function writeCheckpoint(
  storePath: string,
  checkpoint: MigrationCheckpoint,
): void {
  atomicWrite(
    path.join(storePath, "checkpoint.json"),
    JSON.stringify(checkpoint, null, 2),
  );
}

export function readCheckpoint(storePath: string): MigrationCheckpoint | null {
  const p = path.join(storePath, "checkpoint.json");
  if (!existsSync(p)) return null;
  return parseCheckpointFile(p);
}

export function parseCheckpointFile(filePath: string): MigrationCheckpoint {
  let raw: string;
  try {
    raw = readFileSync(filePath, "utf8");
  } catch (err) {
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
  atomicWrite(
    path.join(storePath, "evidence.json"),
    JSON.stringify(evidence, null, 2),
  );
}

export function readEvidence(storePath: string): AssuranceOperationEvidence {
  return JSON.parse(
    readFileSync(path.join(storePath, "evidence.json"), "utf8"),
  ) as AssuranceOperationEvidence;
}

export function writeManifest(
  storePath: string,
  manifest: AssuranceRunManifest,
): void {
  atomicWrite(
    path.join(storePath, "manifest.json"),
    JSON.stringify(manifest, null, 2),
  );
}

export function readManifest(storePath: string): AssuranceRunManifest {
  return JSON.parse(
    readFileSync(path.join(storePath, "manifest.json"), "utf8"),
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
}): AssuranceRunManifest {
  const evidencePath = path.join(options.storePath, "evidence.json");
  const artifactHashes: AssuranceRunManifest["artifactHashes"] = {
    "evidence.json": rawFileSha256(evidencePath),
  };
  const checkpointPath = path.join(options.storePath, "checkpoint.json");
  if (existsSync(checkpointPath)) {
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
    secretsExported: false,
  };
  writeManifest(options.storePath, manifest);
  return manifest;
}

export function wipePrivate(storePath: string): void {
  const priv = path.join(storePath, "private");
  if (existsSync(priv)) {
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

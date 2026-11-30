/**
 * Durable CVR case persistence — filesystem, restart-safe, corruption-detecting.
 * Not a claim of admin-proof tamper resistance; detects accidental/corrupt mutation.
 */
import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  writeSync,
  readdirSync,
} from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { canonicalJson, digestCanonical } from "./ids";
import { verifyHistoryChain } from "./history";
import { CvrDomainError } from "./errors";
import type { CvrCaseAggregate, CvrId } from "./types";
import { CVR_DOMAIN_PACKAGE_VERSION, CVR_DOMAIN_SCHEMA_VERSION } from "./types";

const OPEN_EXCL =
  // eslint-disable-next-line no-bitwise
  (process as NodeJS.Process & { platform: string }).platform === "win32"
    ? // Windows: fall back without O_NOFOLLOW
      require("node:fs").constants.O_WRONLY |
      require("node:fs").constants.O_CREAT |
      require("node:fs").constants.O_EXCL
    : require("node:fs").constants.O_WRONLY |
      require("node:fs").constants.O_CREAT |
      require("node:fs").constants.O_EXCL |
      require("node:fs").constants.O_NOFOLLOW;

export interface CvrStoreManifest {
  kind: "pqc-migrate-cvr-case-store";
  schemaVersion: typeof CVR_DOMAIN_SCHEMA_VERSION;
  packageVersion: typeof CVR_DOMAIN_PACKAGE_VERSION;
  caseId: CvrId;
  updatedAt: string;
  /** Digest of canonical aggregate JSON (excluding this manifest wrapper). */
  aggregateDigest: string;
  /** Optimistic concurrency token — increments on each successful write. */
  revision: number;
}

export interface PersistedCaseEnvelope {
  manifest: CvrStoreManifest;
  aggregate: CvrCaseAggregate;
}

function atomicWriteFile(filePath: string, body: string): void {
  const dir = path.dirname(filePath);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true, mode: 0o700 });
  const tmp = `${filePath}.tmp.${process.pid}.${randomUUID().slice(0, 8)}`;
  let fd: number;
  try {
    fd = openSync(tmp, OPEN_EXCL, 0o600);
  } catch (err) {
    throw new CvrDomainError(
      "CORRUPT_STORE",
      `atomic write failed for ${filePath}: ${(err as Error).message}`,
    );
  }
  try {
    writeSync(fd, body, undefined, "utf8");
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(tmp, filePath);
}

export class CvrCaseStore {
  constructor(readonly rootDir: string) {
    if (!existsSync(rootDir)) {
      mkdirSync(rootDir, { recursive: true, mode: 0o700 });
    }
  }

  caseDir(caseId: CvrId): string {
    return path.join(this.rootDir, caseId);
  }

  caseFile(caseId: CvrId): string {
    return path.join(this.caseDir(caseId), "case.json");
  }

  listCaseIds(): CvrId[] {
    if (!existsSync(this.rootDir)) return [];
    return readdirSync(this.rootDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name.startsWith("cvr-case-"))
      .map((d) => d.name)
      .sort();
  }

  exists(caseId: CvrId): boolean {
    return existsSync(this.caseFile(caseId));
  }

  /**
   * Write aggregate. If expectedRevision is set, reject concurrent updates.
   */
  save(
    aggregate: CvrCaseAggregate,
    options?: { expectedRevision?: number },
  ): CvrStoreManifest {
    const caseId = aggregate.case.caseId;
    const file = this.caseFile(caseId);
    let revision = 1;
    if (existsSync(file)) {
      const current = this.loadEnvelope(caseId);
      if (
        options?.expectedRevision !== undefined &&
        current.manifest.revision !== options.expectedRevision
      ) {
        throw new CvrDomainError(
          "CONCURRENT_UPDATE",
          `case ${caseId} revision mismatch: expected ${options.expectedRevision}, found ${current.manifest.revision}`,
          {
            expected: options.expectedRevision,
            found: current.manifest.revision,
          },
        );
      }
      revision = current.manifest.revision + 1;
    } else if (options?.expectedRevision !== undefined && options.expectedRevision !== 0) {
      throw new CvrDomainError(
        "CONCURRENT_UPDATE",
        `case ${caseId} missing but expected revision ${options.expectedRevision}`,
      );
    }

    const historyCheck = verifyHistoryChain(aggregate.history);
    if (!historyCheck.ok) {
      throw new CvrDomainError("CORRUPT_STORE", historyCheck.detail);
    }

    const aggregateDigest = digestCanonical(aggregate);
    const updatedAt = new Date().toISOString();
    const manifest: CvrStoreManifest = {
      kind: "pqc-migrate-cvr-case-store",
      schemaVersion: CVR_DOMAIN_SCHEMA_VERSION,
      packageVersion: CVR_DOMAIN_PACKAGE_VERSION,
      caseId,
      updatedAt,
      aggregateDigest,
      revision,
    };
    const envelope: PersistedCaseEnvelope = { manifest, aggregate };
    atomicWriteFile(file, canonicalJson(envelope) + "\n");
    return manifest;
  }

  loadEnvelope(caseId: CvrId): PersistedCaseEnvelope {
    const file = this.caseFile(caseId);
    if (!existsSync(file)) {
      throw new CvrDomainError("CASE_NOT_FOUND", `case not found: ${caseId}`);
    }
    let raw: string;
    try {
      raw = readFileSync(file, "utf8");
    } catch (err) {
      throw new CvrDomainError(
        "CORRUPT_STORE",
        `failed to read case ${caseId}: ${(err as Error).message}`,
      );
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new CvrDomainError("CORRUPT_STORE", `case ${caseId}: invalid JSON`);
    }
    const envelope = parsed as PersistedCaseEnvelope;
    if (
      !envelope?.manifest ||
      envelope.manifest.kind !== "pqc-migrate-cvr-case-store" ||
      !envelope.aggregate?.case
    ) {
      throw new CvrDomainError(
        "CORRUPT_STORE",
        `case ${caseId}: missing manifest/aggregate`,
      );
    }
    if (envelope.manifest.caseId !== caseId || envelope.aggregate.case.caseId !== caseId) {
      throw new CvrDomainError(
        "CORRUPT_STORE",
        `case ${caseId}: identity mismatch in store`,
      );
    }
    const expectDigest = digestCanonical(envelope.aggregate);
    if (expectDigest !== envelope.manifest.aggregateDigest) {
      throw new CvrDomainError(
        "CORRUPT_STORE",
        `case ${caseId}: aggregate digest mismatch`,
      );
    }
    const historyCheck = verifyHistoryChain(envelope.aggregate.history);
    if (!historyCheck.ok) {
      throw new CvrDomainError("CORRUPT_STORE", historyCheck.detail);
    }
    return envelope;
  }

  load(caseId: CvrId): CvrCaseAggregate {
    return this.loadEnvelope(caseId).aggregate;
  }

  /** Test/lab helper: overwrite file bytes to simulate corruption. */
  unsafeOverwriteRaw(caseId: CvrId, body: string): void {
    atomicWriteFile(this.caseFile(caseId), body);
  }
}

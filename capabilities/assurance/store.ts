/**
 * CRI-Assurance CVR case store — SoT after
 * CRI-TRANSFORM-01-B62 leaf extract (TX-P6-ASR eighth reversible leaf).
 *
 * Extracted from `cvr/store.ts` (compatibility re-export retained at old
 * path). Durable case persistence / lock / invariant enforcement only —
 * does not weaken evidence isolation / identity / auth, and does not rewrite
 * assurance verdicts. Holds unchanged.
 */

import {
  closeSync,
  existsSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  unlinkSync,
  writeSync,
  readdirSync,
  lstatSync,
} from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { canonicalJson, digestCanonical } from "./ids";
import { verifyHistoryChain } from "./history";
import { assertAggregateInvariants } from "./invariants";
import { CvrDomainError } from "./errors";
import type { CvrCaseAggregate, CvrId } from "./types";
import { CVR_DOMAIN_PACKAGE_VERSION, CVR_DOMAIN_SCHEMA_VERSION } from "./types";
import {
  AssurancePathError,
  assertNotSymlink,
  assertRealDirectory,
  assertSafeRunId,
  containedStorePath,
  openCreateNoFollowFlags,
  prepareContainedStoreDir,
} from "../../migration/assurance/paths";
import {
  AssuranceLockError,
  acquireStoreLock,
} from "../../migration/assurance/lock";

export interface CvrStoreManifest {
  kind: "pqc-migrate-cvr-case-store";
  schemaVersion: typeof CVR_DOMAIN_SCHEMA_VERSION;
  packageVersion: typeof CVR_DOMAIN_PACKAGE_VERSION;
  caseId: CvrId;
  updatedAt: string;
  aggregateDigest: string;
  revision: number;
}

export interface PersistedCaseEnvelope {
  manifest: CvrStoreManifest;
  aggregate: CvrCaseAggregate;
}

function mapPathError(err: unknown): never {
  if (err instanceof AssurancePathError) {
    throw new CvrDomainError("CORRUPT_STORE", `path safety: ${err.message}`, {
      reason: err.reason,
    });
  }
  throw err;
}

function atomicWriteFile(filePath: string, body: string): void {
  const dir = path.dirname(filePath);
  try {
    assertRealDirectory(dir, "atomicWrite parent");
  } catch (err) {
    mapPathError(err);
  }
  const tmp = `${filePath}.tmp.${process.pid}.${randomUUID().slice(0, 8)}`;
  try {
    assertNotSymlink(tmp, "atomicWrite temp");
  } catch (err) {
    mapPathError(err);
  }
  let fd: number;
  try {
    fd = openSync(tmp, openCreateNoFollowFlags(), 0o600);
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
  try {
    assertRealDirectory(dir, "atomicWrite parent before rename");
    try {
      const destStat = lstatSync(filePath);
      if (destStat.isSymbolicLink()) {
        throw new AssurancePathError("destination is symlink", "SYMLINK_DETECTED");
      }
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
        if (err instanceof AssurancePathError) mapPathError(err);
        if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
      }
    }
  } catch (err) {
    try {
      // best-effort cleanup
      unlinkSync(tmp);
    } catch {
      /* ignore */
    }
    mapPathError(err);
  }
  renameSync(tmp, filePath);
}

export class CvrCaseStore {
  readonly rootDir: string;

  constructor(rootDir: string) {
    const resolved = path.resolve(rootDir);
    if (!existsSync(resolved)) {
      mkdirSync(resolved, { recursive: true, mode: 0o700 });
    }
    try {
      assertRealDirectory(resolved, "cvr store root");
    } catch (err) {
      mapPathError(err);
    }
    this.rootDir = resolved;
  }

  caseDir(caseId: CvrId): string {
    try {
      assertSafeRunId(caseId);
      return containedStorePath(this.rootDir, caseId);
    } catch (err) {
      mapPathError(err);
    }
  }

  caseFile(caseId: CvrId): string {
    return path.join(this.caseDir(caseId), "case.json");
  }

  listCaseIds(): CvrId[] {
    try {
      assertRealDirectory(this.rootDir, "cvr store root");
    } catch (err) {
      mapPathError(err);
    }
    return readdirSync(this.rootDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name.startsWith("cvr-case-"))
      .map((d) => d.name)
      .sort();
  }

  exists(caseId: CvrId): boolean {
    try {
      return existsSync(this.caseFile(caseId));
    } catch {
      return false;
    }
  }

  /**
   * Persist aggregate under exclusive store lock with mandatory revision CAS + invariants.
   * `expectedRevision` is required: 0 for create, current revision for update.
   * Callers cannot bypass domain invariants via crafted aggregates.
   */
  save(
    aggregate: CvrCaseAggregate,
    options: { expectedRevision: number },
  ): CvrStoreManifest {
    const caseId = aggregate.case.caseId;
    if (
      options == null ||
      typeof options.expectedRevision !== "number" ||
      !Number.isInteger(options.expectedRevision) ||
      options.expectedRevision < 0
    ) {
      throw new CvrDomainError(
        "INVALID_ARGUMENT",
        `save requires expectedRevision (0 for create, current revision for update)`,
      );
    }
    try {
      assertSafeRunId(caseId);
    } catch (err) {
      mapPathError(err);
    }

    // Ensure contained case directory (symlink-safe)
    let storePath: string;
    try {
      ({ storePath } = prepareContainedStoreDir(this.rootDir, caseId));
    } catch (err) {
      mapPathError(err);
    }

    let lock;
    try {
      lock = acquireStoreLock(storePath);
    } catch (err) {
      if (err instanceof AssuranceLockError) {
        throw new CvrDomainError(
          "CONCURRENT_UPDATE",
          `case ${caseId} store lock held by another process`,
        );
      }
      throw err;
    }
    try {
      const file = path.join(storePath, "case.json");
      let revision = 1;
      if (existsSync(file)) {
        const current = this.loadEnvelopeUnlocked(caseId, file);
        if (current.manifest.revision !== options.expectedRevision) {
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
      } else if (options.expectedRevision !== 0) {
        throw new CvrDomainError(
          "CONCURRENT_UPDATE",
          `case ${caseId} missing but expected revision ${options.expectedRevision}`,
        );
      }

      // Defense in depth: service + store both enforce invariants
      assertAggregateInvariants(aggregate);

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
    } finally {
      lock.release();
    }
  }

  loadEnvelope(caseId: CvrId): PersistedCaseEnvelope {
    const file = this.caseFile(caseId);
    const storePath = this.caseDir(caseId);
    let lock;
    try {
      lock = acquireStoreLock(storePath);
    } catch (err) {
      if (err instanceof AssuranceLockError) {
        throw new CvrDomainError(
          "CONCURRENT_UPDATE",
          `case ${caseId} store lock held by another process`,
        );
      }
      throw err;
    }
    try {
      return this.loadEnvelopeUnlocked(caseId, file);
    } finally {
      lock.release();
    }
  }

  private loadEnvelopeUnlocked(
    caseId: CvrId,
    file: string,
  ): PersistedCaseEnvelope {
    if (!existsSync(file)) {
      throw new CvrDomainError("CASE_NOT_FOUND", `case not found: ${caseId}`);
    }
    try {
      assertNotSymlink(file, "case.json");
    } catch (err) {
      mapPathError(err);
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
    if (
      envelope.manifest.caseId !== caseId ||
      envelope.aggregate.case.caseId !== caseId
    ) {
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
    assertAggregateInvariants(envelope.aggregate);
    return envelope;
  }

  load(caseId: CvrId): CvrCaseAggregate {
    return this.loadEnvelope(caseId).aggregate;
  }

  /** Test helper: overwrite raw bytes (bypasses invariants — for corruption tests). */
  unsafeOverwriteRaw(caseId: CvrId, body: string): void {
    const storePath = this.caseDir(caseId);
    if (!existsSync(storePath)) {
      prepareContainedStoreDir(this.rootDir, caseId);
    }
    atomicWriteFile(path.join(storePath, "case.json"), body);
  }
}

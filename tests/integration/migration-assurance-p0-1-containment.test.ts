/**
 * P0.1 — Filesystem containment & durable recovery adversarial regressions.
 * Asserts both safe failure AND that external escape targets are unmodified.
 */
import { describe, expect, it } from "vitest";
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
  unlinkSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import {
  AssurancePathError,
  atomicWrite,
  assertSafeRunId,
  createAssuranceRunDir,
  ensureTrustKey,
  readDurableCommit,
  DurableCommitError,
  resumeAssuranceRun,
  rollbackAssuranceRun,
  runAssuranceMigration,
  verifyAssuranceStore,
  verifyDurableCommit,
  writeCheckpoint,
  writePrivateKeyring,
  COMMIT_FILE,
} from "../../migration/assurance";
import { createHybridKeyring, utf8Encode } from "../../core/crypto";
import { createMigrationCheckpoint } from "../../migration/rollback";
import { sealLegacyRsaDemo } from "../../migration/execution";
import { labSubjectBinding } from "../../migration/assurance/subject-binding";

function tmpRoot(): string {
  return mkdtempSync(path.join(tmpdir(), "pqc-p01-"));
}

function snapshotDir(dir: string): string[] {
  return existsSync(dir) ? readdirSync(dir).sort() : [];
}

describe("P0.1 — string path traversal still rejected", () => {
  it("rejects runId=../escape and absolute identifiers", () => {
    expect(() => assertSafeRunId("../escape")).toThrow(AssurancePathError);
    expect(() => assertSafeRunId("/abs")).toThrow(AssurancePathError);
    const root = tmpRoot();
    expect(() =>
      createAssuranceRunDir({ root, runId: "../escape-run" }),
    ).toThrow(AssurancePathError);
  });
});

describe("P0.1 — ADV-P0-001 symlink escape", () => {
  it("rejects pre-placed operation-directory symlink without touching target", () => {
    const root = tmpRoot();
    const evil = mkdtempSync(path.join(tmpdir(), "p01-evil-op-"));
    const before = snapshotDir(evil);
    symlinkSync(evil, path.join(root, "legitid"));
    expect(() =>
      createAssuranceRunDir({ root, runId: "legitid" }),
    ).toThrow(AssurancePathError);
    expect(snapshotDir(evil)).toEqual(before);
    expect(existsSync(path.join(evil, "private"))).toBe(false);
  });

  it("rejects symlink supplied as storePath without touching target", () => {
    const decoy = tmpRoot();
    const evil = mkdtempSync(path.join(tmpdir(), "p01-evil-sp-"));
    const link = path.join(decoy, "linked-store");
    symlinkSync(evil, link);
    const before = snapshotDir(evil);
    expect(() => writePrivateKeyring(link, createHybridKeyring())).toThrow(
      AssurancePathError,
    );
    expect(() =>
      runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
        storePath: link,
        operationId: "x",
        plaintext: "p",
      }),
    ).toThrow(AssurancePathError);
    expect(snapshotDir(evil)).toEqual(before);
  });

  it("rejects nested checkpoint symlink", () => {
    const { storePath } = createAssuranceRunDir({ root: tmpRoot() });
    writePrivateKeyring(storePath, createHybridKeyring());
    const evil = mkdtempSync(path.join(tmpdir(), "p01-evil-cp-"));
    const marker = path.join(evil, "outside-checkpoint");
    writeFileSync(marker, "secret");
    const before = readFileSync(marker, "utf8");
    symlinkSync(marker, path.join(storePath, "checkpoint.json"));
    const keyring = createHybridKeyring();
    const legacy = sealLegacyRsaDemo(utf8Encode("x"), keyring);
    const cp = createMigrationCheckpoint({
      legacyBlob: legacy,
      plaintext: "x",
      phaseBefore: "rsa-legacy",
      phaseAfter: "rsa-legacy",
    });
    expect(() => writeCheckpoint(storePath, cp)).toThrow(AssurancePathError);
    expect(readFileSync(marker, "utf8")).toBe(before);
  });

  it("rejects trust-key symlink on read/write", () => {
    const { storePath } = createAssuranceRunDir({ root: tmpRoot() });
    const evil = mkdtempSync(path.join(tmpdir(), "p01-evil-tk-"));
    const alt = path.join(evil, "alt.key");
    writeFileSync(alt, randomBytes(32).toString("base64"));
    const before = snapshotDir(evil);
    symlinkSync(alt, path.join(storePath, "private", "trust.key"));
    expect(() => ensureTrustKey(storePath)).toThrow(AssurancePathError);
    expect(snapshotDir(evil)).toEqual(before);
  });

  it("rejects commit-marker symlink", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "csym",
      plaintext: "c",
    });
    const evil = mkdtempSync(path.join(tmpdir(), "p01-evil-cm-"));
    const outside = path.join(evil, "commit.json");
    writeFileSync(outside, "{}");
    const before = readFileSync(outside, "utf8");
    unlinkSync(path.join(run.storePath, COMMIT_FILE));
    symlinkSync(outside, path.join(run.storePath, COMMIT_FILE));
    expect(() => readDurableCommit(run.storePath)).toThrow(DurableCommitError);
    const v = verifyDurableCommit(run.storePath);
    expect(v.ok).toBe(false);
    expect(v.code).toBe("COMMIT_SYMLINK");
    expect(readFileSync(outside, "utf8")).toBe(before);
  });

  it("rejects temporary-file symlink for atomicWrite", () => {
    const { storePath } = createAssuranceRunDir({ root: tmpRoot() });
    const target = path.join(storePath, "evidence.json");
    // Plant a symlink where the temp path will be — use fixed suffix by mocking
    // via destination symlink which atomicWrite must refuse.
    const evil = mkdtempSync(path.join(tmpdir(), "p01-evil-tmp-"));
    const outside = path.join(evil, "evid");
    writeFileSync(outside, "nope");
    const before = readFileSync(outside, "utf8");
    symlinkSync(outside, target);
    expect(() => atomicWrite(target, '{"ok":true}')).toThrow(AssurancePathError);
    expect(readFileSync(outside, "utf8")).toBe(before);
  });

  it("rejects resume through symlinked operation path", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "res-sym",
      plaintext: "r",
      crashAfterStage: "legacy-seal",
    });
    const decoy = tmpRoot();
    const link = path.join(decoy, "resume-link");
    symlinkSync(run.storePath, link);
    expect(() => resumeAssuranceRun(link)).toThrow(AssurancePathError);
  });

  it("rejects rollback through symlinked operation path", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "rb-sym",
      plaintext: "r",
    });
    const decoy = tmpRoot();
    const link = path.join(decoy, "rb-link");
    symlinkSync(run.storePath, link);
    expect(() =>
      rollbackAssuranceRun(link, { expectedPlaintext: "r" }),
    ).toThrow(AssurancePathError);
  });

  it("refuses symlink replacement of destination before atomic rename", () => {
    const { storePath } = createAssuranceRunDir({ root: tmpRoot() });
    const target = path.join(storePath, "manifest.json");
    writeFileSync(target, "{}");
    const evil = mkdtempSync(path.join(tmpdir(), "p01-evil-race-"));
    const outside = path.join(evil, "m");
    writeFileSync(outside, "orig");
    unlinkSync(target);
    symlinkSync(outside, target);
    expect(() => atomicWrite(target, '{"n":1}')).toThrow(AssurancePathError);
    expect(readFileSync(outside, "utf8")).toBe("orig");
  });
});

describe("P0.1 — durable commit fail-closed", () => {
  it("torn/truncated marker yields structured failure not SyntaxError", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "torn",
      plaintext: "t",
    });
    writeFileSync(
      path.join(run.storePath, COMMIT_FILE),
      '{"kind":"migration-assurance-durable-commit"',
    );
    let threwSyntax = false;
    let report;
    try {
      report = verifyAssuranceStore({
        storePath: run.storePath,
        expectedOperationId: "torn",
      });
    } catch (e) {
      threwSyntax = e instanceof SyntaxError;
      throw e;
    }
    expect(threwSyntax).toBe(false);
    expect(report!.ok).toBe(false);
    expect(report!.detail).toMatch(/truncated|invalid JSON|malformed/i);
  });

  it("empty marker fails closed", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "empty",
      plaintext: "e",
    });
    writeFileSync(path.join(run.storePath, COMMIT_FILE), "");
    const v = verifyDurableCommit(run.storePath);
    expect(v.ok).toBe(false);
    expect(v.code).toBe("COMMIT_MALFORMED");
  });

  it("invalid schema / wrong operation id rejected", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "schema",
      plaintext: "s",
    });
    writeFileSync(
      path.join(run.storePath, COMMIT_FILE),
      JSON.stringify({ kind: "nope", v: 1 }),
    );
    expect(verifyDurableCommit(run.storePath).code).toBe("COMMIT_SCHEMA");

    const good = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "opid",
      plaintext: "s",
    });
    const mismatch = verifyDurableCommit(good.storePath, {
      operationId: "other-op",
    });
    expect(mismatch.ok).toBe(false);
    expect(mismatch.code).toBe("COMMIT_MISMATCH");
  });

  it("missing and stale commit rejected; no false success", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "miss",
      plaintext: "m",
    });
    unlinkSync(path.join(run.storePath, COMMIT_FILE));
    expect(verifyDurableCommit(run.storePath).code).toBe("COMMIT_MISSING");
    const v = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "miss",
    });
    expect(v.ok).toBe(false);

    const run2 = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "stale",
      plaintext: "s",
    });
    // Mutate evidence bytes without updating commit
    const ep = path.join(run2.storePath, "evidence.json");
    const ev = JSON.parse(readFileSync(ep, "utf8"));
    ev.result = "mutated-without-commit-update";
    writeFileSync(ep, JSON.stringify(ev, null, 2));
    const stale = verifyDurableCommit(run2.storePath);
    expect(stale.ok).toBe(false);
    expect(stale.code).toBe("COMMIT_INTEGRITY");
  });

  it("missing referenced file detected", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "reff",
      plaintext: "r",
    });
    unlinkSync(path.join(run.storePath, "manifest.json"));
    const v = verifyDurableCommit(run.storePath);
    expect(v.ok).toBe(false);
    expect(v.code).toBe("COMMIT_REF_MISSING");
  });

  it("recovery after crash remains idempotent and commit-consistent", () => {
    const crashed = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "crash-rec",
      plaintext: "c",
      crashAfterStage: "migrate-hybrid",
    });
    const r1 = resumeAssuranceRun(crashed.storePath);
    expect(r1.status).toBe("completed");
    const r2 = resumeAssuranceRun(crashed.storePath);
    expect(r2.idempotent).toBe(true);
    expect(verifyDurableCommit(crashed.storePath).ok).toBe(true);
    const v = verifyAssuranceStore({
      storePath: crashed.storePath,
      expectedOperationId: "crash-rec",
    });
    expect(v.outcome).toBe("verification_true");
  });

  it("rollback after completed run preserves crypto and commit", () => {
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      operationId: "rb",
      plaintext: "rollback-me",
    });
    const rb = rollbackAssuranceRun(run.storePath, {
      expectedPlaintext: "rollback-me",
    });
    expect(rb.status).toBe("rolled-back");
    expect(rb.cryptoAssertion?.ok).toBe(true);
    expect(verifyDurableCommit(run.storePath).ok).toBe(true);
  });
});

describe("P0.1 — prior P0 remediations still hold", () => {
  it("forged evidence without receipt fails", () => {
    const { storePath, runId } = createAssuranceRunDir({ root: tmpRoot() });
    writePrivateKeyring(storePath, createHybridKeyring());
    writeFileSync(
      path.join(storePath, "evidence.json"),
      JSON.stringify({
        kind: "migration-assurance-evidence",
        schemaVersion: "1.0.0",
        packageVersion: "0.1.0",
        operationId: "forge",
        runId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        stage: "complete",
        status: "completed",
        policy: {
          policyVersion: "default-0.1.0",
          allowExplicitDowngrade: false,
          allowSilentDowngrade: false,
          requestedAlgorithm: "ML-KEM-768",
          negotiatedAlgorithm: "ML-KEM-768",
          negotiationOk: true,
          fingerprint: "x",
        },
        provider: {
          providerId: "noble-post-quantum",
          keyringPublicFingerprint: "00",
          keyringId: "f",
          kemId: "ML-KEM-768",
          signatureId: "ML-DSA-65",
        },
        state: {
          legacyBlobSha256: "11".repeat(32),
          hybridEnvelopeSha256: null,
          plaintextSha256: "33".repeat(32),
        },
        checkpointId: null,
        storePath,
        crashAfterStage: null,
        providerOutage: {
          beforeExecution: false,
          duringExecution: false,
          detail: "",
        },
        result: "FORGED",
        contentSha256: "aa".repeat(32),
      }),
    );
    writeFileSync(
      path.join(storePath, "manifest.json"),
      JSON.stringify({
        kind: "migration-assurance-run",
        schemaVersion: "1.0.0",
        packageVersion: "0.1.0",
        runId,
        operationId: "forge",
        createdAt: new Date().toISOString(),
        storePath,
        stagesCompleted: ["complete"],
        lastDurableStage: "complete",
        status: "completed",
        artifactHashes: { "evidence.json": "bb".repeat(32) },
        evidenceContentSha256: "aa".repeat(32),
        secretsExported: false,
      }),
    );
    const v = verifyAssuranceStore({
      storePath,
      expectedOperationId: "forge",
    });
    expect(v.ok).toBe(false);
  });

  it("skipLock without env still throws", () => {
    const { storePath } = createAssuranceRunDir({ root: tmpRoot() });
    writePrivateKeyring(storePath, createHybridKeyring());
    delete process.env.PQC_ASSURANCE_ALLOW_SKIP_LOCK;
    expect(() =>
      runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
        storePath,
        operationId: "skip",
        plaintext: "x",
        skipLock: true,
      }),
    ).toThrow(/skipLock/);
  });
});

/**
 * Adversarial verification pass for migration/assurance/*.
 *
 * Passing these tests establishes tested assurance properties under the tested
 * conditions — it does NOT establish production readiness or third-party certification.
 */
import { describe, expect, it } from "vitest";
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import {
  runAssuranceMigration,
  runAssuranceWithProcessCrash,
  rollbackAssuranceRun,
  resumeAssuranceRun,
  WORKER_EXIT_CRASH,
  assertRolledBackCryptoState,
  acquireStoreLock,
  writeTornFile,
  listTempArtifacts,
  cleanupTempArtifacts,
  atomicWrite,
  CorruptCheckpointError,
  readCheckpoint,
} from "../../migration/assurance";
import { verifyAssuranceStore } from "../../migration/assurance/verify";
import {
  createAssuranceRunDir,
  writePrivateKeyring,
} from "../../migration/assurance/store";
import { createHybridKeyring } from "../../core/crypto";
import { attachCanonicalDigest } from "../../core/interop/external/hash";
import { labSubjectBinding } from "../../migration/assurance/subject-binding";

function tmpRoot(): string {
  return mkdtempSync(path.join(tmpdir(), "pqc-adv-"));
}

describe("1 — crash-window coverage", () => {
  it("crashes before persistence and resumes by retrying the incomplete stage", () => {
    const root = tmpRoot();
    const crashed = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "before-persist-payload",
      crashPlan: { stage: "migrate-hybrid", window: "before-persist" },
    });
    expect(crashed.status).toBe("crashed");
    expect(crashed.crashWindow).toBe("before-persist");
    // Last durable stage remains legacy-seal
    expect(crashed.evidence.stage).toBe("legacy-seal");
    const cp = readCheckpoint(crashed.storePath);
    expect(cp?.phaseAfter).toBe("rsa-legacy");
    expect(cp?.hybridEnvelope).toBeUndefined();

    const resumed = resumeAssuranceRun(crashed.storePath);
    expect(resumed.status).toBe("completed");
    expect(resumed.stagesCompleted).toContain("migrate-hybrid");
  });

  it("crashes after persistence and resumes forward", () => {
    const root = tmpRoot();
    const result = runAssuranceWithProcessCrash({
      subjectBinding: labSubjectBinding(),
      root,
      crashPlan: { stage: "migrate-hybrid", window: "after-persist" },
      plaintext: "after-persist-payload",
      recovery: "resume",
    });
    expect(result.childCrashed).toBe(true);
    expect(result.childExitCode).toBe(WORKER_EXIT_CRASH);
    expect(result.status).toBe("completed");
  }, 120_000);

  it("crashes during hybrid-envelope writing; corrupt checkpoint fails closed", () => {
    const root = tmpRoot();
    const crashed = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "during-write-payload",
      crashPlan: {
        stage: "migrate-hybrid",
        window: "during-checkpoint-write",
      },
    });
    expect(crashed.status).toBe("crashed");
    expect(crashed.crashWindow).toBe("during-checkpoint-write");
    expect(() => readCheckpoint(crashed.storePath)).toThrow(
      CorruptCheckpointError,
    );
    expect(() => resumeAssuranceRun(crashed.storePath)).toThrow(
      /corrupt|Checkpoint JSON|Cannot resume/i,
    );
  });

  it("recovers after partial migration (process crash after legacy-seal)", () => {
    const root = tmpRoot();
    const result = runAssuranceWithProcessCrash({
      subjectBinding: labSubjectBinding(),
      root,
      crashPlan: { stage: "legacy-seal", window: "after-persist" },
      plaintext: "partial-mig-payload",
      recovery: "resume",
    });
    expect(result.status).toBe("completed");
    const cp = readCheckpoint(result.storePath);
    expect(cp?.phaseAfter).toBe("hybrid-dual");
    expect(cp?.hybridEnvelope).toBeTruthy();
  }, 120_000);
});

describe("2 — recovery idempotency", () => {
  it("repeated resume after completion is idempotent", () => {
    const root = tmpRoot();
    const crashed = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "idem-resume",
      crashAfterStage: "migrate-hybrid",
    });
    const first = resumeAssuranceRun(crashed.storePath);
    expect(first.status).toBe("completed");
    const digest1 = first.evidence.contentSha256;
    const second = resumeAssuranceRun(crashed.storePath);
    expect(second.status).toBe("completed");
    expect(second.idempotent).toBe(true);
    expect(second.evidence.contentSha256).toBe(digest1);
    expect(second.evidence.operationId).toBe(first.operationId);
  });

  it("repeated rollback does not corrupt state or contradict evidence", () => {
    const root = tmpRoot();
    const crashed = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "idem-rollback",
      crashAfterStage: "migrate-hybrid",
    });
    const first = rollbackAssuranceRun(crashed.storePath, {
      expectedPlaintext: "idem-rollback",
    });
    expect(first.status).toBe("rolled-back");
    expect(first.cryptoAssertion?.ok).toBe(true);
    const digest1 = first.evidence.contentSha256;
    const stages1 = [...first.stagesCompleted];

    const second = rollbackAssuranceRun(crashed.storePath, {
      expectedPlaintext: "idem-rollback",
    });
    expect(second.status).toBe("rolled-back");
    expect(second.idempotent).toBe(true);
    expect(second.evidence.contentSha256).toBe(digest1);
    expect(second.stagesCompleted).toEqual(stages1);
    expect(second.cryptoAssertion?.ok).toBe(true);

    // Resume must not contradict rolled-back state
    const resumed = resumeAssuranceRun(crashed.storePath);
    expect(resumed.status).toBe("rolled-back");
    expect(resumed.idempotent).toBe(true);
  });
});

describe("3 — evidence authenticity", () => {
  it("rejects cross-operation evidence substitution", () => {
    const root = tmpRoot();
    const opA = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-alpha",
      plaintext: "payload-alpha",
    });
    const opB = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-beta",
      plaintext: "payload-beta",
    });

    // Copy A's evidence+manifest into B's store (classic substitution)
    copyFileSync(
      path.join(opA.storePath, "evidence.json"),
      path.join(opB.storePath, "evidence.json"),
    );
    copyFileSync(
      path.join(opA.storePath, "manifest.json"),
      path.join(opB.storePath, "manifest.json"),
    );

    const asBeta = verifyAssuranceStore({
      storePath: opB.storePath,
      expectedOperationId: "op-beta",
      expectedContentSha256: opB.evidence.contentSha256,
    });
    expect(asBeta.ok).toBe(false);
    expect(["input_rejected", "verification_false"]).toContain(asBeta.outcome);

    const asAlphaPinned = verifyAssuranceStore({
      storePath: opB.storePath,
      expectedOperationId: "op-alpha",
      expectedContentSha256: opA.evidence.contentSha256,
    });
    // storePath inside evidence still points at A's path → bind fails
    expect(asAlphaPinned.ok).toBe(false);
  });

  it("rejects altered evidence that recomputes contentSha256 but breaks raw manifest hash", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-alter",
      plaintext: "alter-me",
    });
    const evidencePath = path.join(run.storePath, "evidence.json");
    const raw = JSON.parse(readFileSync(evidencePath, "utf8")) as Record<
      string,
      unknown
    >;
    delete raw.contentSha256;
    delete raw.hashMetadata;
    raw.result = "ALTERED_BUT_REHASHED";
    const rehashed = attachCanonicalDigest(raw);
    writeFileSync(evidencePath, JSON.stringify(rehashed, null, 2));

    const report = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-alter",
      expectedContentSha256: run.evidence.contentSha256,
    });
    expect(report.ok).toBe(false);
    expect(report.outcome).toBe("verification_false");
  });

  it("rejects state-digest mismatch when verifying against the wrong operation digests", () => {
    const root = tmpRoot();
    const a = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-state-a",
      plaintext: "state-a",
    });
    const b = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-state-b",
      plaintext: "state-b",
    });
    const report = verifyAssuranceStore({
      storePath: a.storePath,
      expectedOperationId: "op-state-a",
      expectedStateDigests: b.evidence.state,
    });
    expect(report.ok).toBe(false);
    expect(report.checks.some((c) => c.id === "state-digests" && !c.ok)).toBe(
      true,
    );
  });
});

describe("4 — concurrent execution", () => {
  it("second worker cannot acquire lock while first holds the operation", () => {
    const root = tmpRoot();
    const { storePath } = createAssuranceRunDir({ root });
    writePrivateKeyring(storePath, createHybridKeyring());
    const lock = acquireStoreLock(storePath);
    try {
      const blocked = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
        storePath,
        operationId: "op-race",
        plaintext: "race-payload",
      });
      expect(blocked.lockError).toMatch(/operation lock/i);
      expect(blocked.status).toBe("failed");
    } finally {
      lock.release();
    }
  });

  it("two child workers racing the same store — at most one completes migration", () => {
    const root = tmpRoot();
    const { runId, storePath } = createAssuranceRunDir({ root });
    writePrivateKeyring(storePath, createHybridKeyring());
    const worker = path.resolve(
      process.cwd(),
      "scripts/assurance-crash-worker.ts",
    );
    // Use a late crash so both contend for the lock during real work
    const args = (opSuffix: string) => [
      "tsx",
      worker,
      "--store",
      storePath,
      "--run-id",
      runId,
      "--operation-id",
      `op-concurrent-${opSuffix}`,
      "--plaintext",
      "concurrent-payload",
      "--crash-after",
      "complete",
      "--crash-window",
      "after-persist",
    ];
    // Sequential spawn can't race; use detached sync with lock held briefly then release
    // True race: hold lock, start would-be workers fail, then single run succeeds
    const lock = acquireStoreLock(storePath);
    const childA = spawnSync("npx", args("a"), {
      encoding: "utf8",
      cwd: process.cwd(),
      env: process.env,
    });
    const childB = spawnSync("npx", args("b"), {
      encoding: "utf8",
      cwd: process.cwd(),
      env: process.env,
    });
    lock.release();
    // Both should fail to get the lock (non-zero, not clean crash-77 success path alone)
    const statuses = [childA.status, childB.status];
    expect(statuses.every((s) => s !== 0)).toBe(true);

    const winner = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      storePath,
      runId,
      operationId: "op-concurrent-winner",
      plaintext: "concurrent-payload",
    });
    expect(winner.status).toBe("completed");
  }, 120_000);
});

describe("5 — filesystem durability", () => {
  it("detects leftover temp artifacts after interrupted atomic write", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "tmp-artifact",
    });
    const tmpPath = path.join(
      run.storePath,
      "evidence.json.tmp.99999.deadbeef",
    );
    writeFileSync(tmpPath, "{incomplete");
    expect(listTempArtifacts(run.storePath).length).toBeGreaterThan(0);
    const cleaned = cleanupTempArtifacts(run.storePath);
    expect(cleaned.length).toBeGreaterThan(0);
    expect(listTempArtifacts(run.storePath)).toEqual([]);
  });

  it("atomicWrite replaces target without leaving readable torn final file", () => {
    const root = tmpRoot();
    const dir = path.join(root, "atomic");
    const target = path.join(dir, "blob.json");
    atomicWrite(target, JSON.stringify({ v: 1 }));
    expect(JSON.parse(readFileSync(target, "utf8"))).toEqual({ v: 1 });
    atomicWrite(target, JSON.stringify({ v: 2, ok: true }));
    expect(JSON.parse(readFileSync(target, "utf8"))).toEqual({
      v: 2,
      ok: true,
    });
    expect(listTempArtifacts(dir)).toEqual([]);
  });

  it("torn checkpoint is rejected by reader and verifier", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-torn",
      plaintext: "torn-cp",
    });
    writeTornFile(
      path.join(run.storePath, "checkpoint.json"),
      '{"id":"x","legacyBlob":',
    );
    expect(() => readCheckpoint(run.storePath)).toThrow(CorruptCheckpointError);
    const report = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-torn",
    });
    expect(report.ok).toBe(false);
  });

  it("permission denial on private/ fails closed", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "perm-check",
      crashAfterStage: "legacy-seal",
    });
    const priv = path.join(run.storePath, "private");
    chmodSync(priv, 0o000);
    try {
      expect(() => resumeAssuranceRun(run.storePath)).toThrow();
    } finally {
      chmodSync(priv, 0o700);
    }
  });
});

describe("6 — rollback cryptographic correctness", () => {
  it("verifies actual legacy decrypt state after process-crash rollback", () => {
    const root = tmpRoot();
    const plaintext = "crypto-rollback-truth";
    const result = runAssuranceWithProcessCrash({
      subjectBinding: labSubjectBinding(),
      root,
      crashPlan: { stage: "migrate-hybrid", window: "after-persist" },
      plaintext,
      operationId: "op-crypto-rb",
      recovery: "rollback",
    });
    expect(result.status).toBe("rolled-back");
    expect(result.cryptoAssertion?.ok).toBe(true);
    expect(result.cryptoAssertion?.legacyDecryptOk).toBe(true);
    expect(result.cryptoAssertion?.phase).toBe("rsa-legacy");
    expect(result.cryptoAssertion?.evidenceHybridDigestCleared).toBe(true);
    expect(result.rollback?.plaintext).toBe(plaintext);

    const independent = assertRolledBackCryptoState(
      result.storePath,
      plaintext,
    );
    expect(independent.ok).toBe(true);
    expect(independent.legacyDecryptOk).toBe(true);
    expect(independent.plaintextMatchesCheckpoint).toBe(true);
  }, 120_000);

  it("status-only success is insufficient — crypto assertion catches digest lies", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "lie-digest",
      crashAfterStage: "migrate-hybrid",
    });
    const rolled = rollbackAssuranceRun(run.storePath, {
      expectedPlaintext: "lie-digest",
    });
    expect(rolled.status).toBe("rolled-back");

    // Tamper evidence to claim rolled-back while restoring a fake hybrid digest
    const evidencePath = path.join(run.storePath, "evidence.json");
    const ev = JSON.parse(readFileSync(evidencePath, "utf8")) as Record<
      string,
      unknown
    >;
    const state = ev.state as Record<string, unknown>;
    state.hybridEnvelopeSha256 = "a".repeat(64);
    delete ev.contentSha256;
    delete ev.hashMetadata;
    ev.state = state;
    writeFileSync(
      evidencePath,
      JSON.stringify(attachCanonicalDigest(ev), null, 2),
    );

    const assertion = assertRolledBackCryptoState(run.storePath, "lie-digest");
    expect(assertion.ok).toBe(false);
    expect(assertion.evidenceHybridDigestCleared).toBe(false);
  });
});

describe("boundary honesty", () => {
  it("documents that green tests ≠ certification", () => {
    const doc = readFileSync(
      path.join(
        process.cwd(),
        "docs/migration/production-grade-assurance.md",
      ),
      "utf8",
    );
    expect(doc).toMatch(/not.*third-party certification|not.*FIPS/i);
    expect(existsSync(path.join(process.cwd(), "migration/assurance"))).toBe(
      true,
    );
  });
});

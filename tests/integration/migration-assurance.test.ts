/**
 * Production-grade migration assurance acceptance tests.
 * Durable rollback is proven via real child-process crash + recovery —
 * not an in-process rollback function call alone.
 */
import { describe, expect, it } from "vitest";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  runAssuranceMigration,
  runAssuranceWithProcessCrash,
  rollbackAssuranceRun,
  resumeAssuranceRun,
  WORKER_EXIT_CRASH,
} from "../../migration/assurance/run";
import { verifyAssuranceStore } from "../../migration/assurance/verify";
import { readEvidence, readManifest } from "../../migration/assurance/store";
import { PACKAGE_VERSION_PIN } from "../../migration/assurance/types";
import { labSubjectBinding } from "../../migration/assurance/subject-binding";

function tmpRoot(): string {
  return mkdtempSync(path.join(tmpdir(), "pqc-assurance-"));
}

describe("migration assurance — happy path + evidence binding", () => {
  it("binds evidence to the exact migration operation and verifies after restart", () => {
    const root = tmpRoot();
    const operationId = "op-bind-001";
    const first = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId,
      plaintext: "assurance-bind-payload",
    });
    expect(first.status).toBe("completed");
    expect(first.evidence.operationId).toBe(operationId);
    expect(first.evidence.packageVersion).toBe(PACKAGE_VERSION_PIN);
    expect(first.evidence.contentSha256).toMatch(/^[a-f0-9]{64}$/);

    // Independent verification — only disk path + expected operation id
    const report = verifyAssuranceStore({
      storePath: first.storePath,
      expectedOperationId: operationId,
      expectedRunId: first.runId,
    });
    expect(report.outcome).toBe("verification_true");
    expect(report.ok).toBe(true);
    expect(report.secretsFound).toBe(false);

    // Simulate process restart: re-read artifacts, verify again
    const evidenceReload = readEvidence(first.storePath);
    const manifestReload = readManifest(first.storePath);
    expect(evidenceReload.contentSha256).toBe(first.evidence.contentSha256);
    expect(manifestReload.evidenceContentSha256).toBe(
      evidenceReload.contentSha256,
    );
    const afterRestart = verifyAssuranceStore({
      storePath: first.storePath,
      expectedOperationId: operationId,
    });
    expect(afterRestart.outcome).toBe("verification_true");
  });
});

describe("migration assurance — process crash + durable recovery", () => {
  it("injects crash in a child process and resumes to completion", () => {
    const root = tmpRoot();
    const result = runAssuranceWithProcessCrash({
      subjectBinding: labSubjectBinding(),
      root,
      crashAfterStage: "migrate-hybrid",
      plaintext: "crash-resume-payload",
      recovery: "resume",
    });
    expect(result.childCrashed).toBe(true);
    expect(result.childExitCode).toBe(WORKER_EXIT_CRASH);
    expect(result.recoveryMode).toBe("resume");
    expect(result.status).toBe("completed");
    expect(result.stagesCompleted).toContain("complete");

    const verify = verifyAssuranceStore({
      storePath: result.storePath,
      expectedOperationId: result.operationId,
    });
    expect(verify.outcome).toBe("verification_true");
  }, 120_000);

  it("injects crash in a child process and rolls back from durable checkpoint", () => {
    const root = tmpRoot();
    const result = runAssuranceWithProcessCrash({
      subjectBinding: labSubjectBinding(),
      root,
      crashAfterStage: "migrate-hybrid",
      plaintext: "crash-rollback-payload",
      operationId: "op-crash-rollback",
      recovery: "rollback",
    });
    expect(result.childCrashed).toBe(true);
    expect(result.childExitCode).toBe(WORKER_EXIT_CRASH);
    expect(result.status).toBe("rolled-back");
    expect(result.rollback?.matchesCheckpoint).toBe(true);
    expect(result.rollback?.recoveredFrom).toBe("legacy-rsa");
    expect(result.rollback?.plaintext).toBe("crash-rollback-payload");

    // Evidence after rollback still independently verifiable for the operation
    const verify = verifyAssuranceStore({
      storePath: result.storePath,
      expectedOperationId: "op-crash-rollback",
    });
    expect(verify.outcome).toBe("verification_true");
    expect(readEvidence(result.storePath).status).toBe("rolled-back");
  }, 120_000);

  it("recovers after partial state (crash after legacy-seal) via resume", () => {
    const root = tmpRoot();
    const result = runAssuranceWithProcessCrash({
      subjectBinding: labSubjectBinding(),
      root,
      crashAfterStage: "legacy-seal",
      plaintext: "partial-state-payload",
      recovery: "resume",
    });
    expect(result.childCrashed).toBe(true);
    expect(result.status).toBe("completed");
    expect(existsSync(path.join(result.storePath, "checkpoint.json"))).toBe(
      true,
    );
  }, 120_000);
});

describe("migration assurance — provider outage", () => {
  it("rejects migration when provider is unavailable before execution", () => {
    const root = tmpRoot();
    const result = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "outage-before",
      providerOutage: { beforeExecution: true },
    });
    expect(result.status).toBe("failed");
    expect(result.providerOutageDetail).toMatch(/before migration/i);
    expect(result.providerOutageDetail).toMatch(/no classical fallback/i);
    expect(result.stagesCompleted).not.toContain("migrate-hybrid");
  });

  it("rejects mid-flight when provider fails during execution (no weaker fallback)", () => {
    const root = tmpRoot();
    const result = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "outage-during",
      providerOutage: { duringExecution: true },
    });
    expect(result.status).toBe("failed");
    expect(result.providerOutageDetail).toMatch(/during migration/i);
    expect(result.providerOutageDetail).toMatch(/weaker classical fallback/i);
    // Pre-migration durable state may exist; forward migration must not complete
    expect(result.stagesCompleted).not.toContain("complete");
    expect(result.evidence.stage).not.toBe("complete");
  });
});

describe("migration assurance — weaker fallback rejection", () => {
  it("rejects weaker fallback algorithms under default policy", () => {
    const root = tmpRoot();
    const result = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "no-downgrade",
      attemptWeakerFallback: true,
    });
    expect(result.status).toBe("failed");
    expect(result.downgradeRejected).toBeTruthy();
    expect(result.downgradeRejected).toMatch(/ML-KEM-768/);
    expect(result.stagesCompleted).not.toContain("migrate-hybrid");
  });
});

describe("migration assurance — tampered / stale / mismatched evidence", () => {
  it("rejects tampered evidence (content digest)", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-tamper",
      plaintext: "tamper-me",
    });
    const evidencePath = path.join(run.storePath, "evidence.json");
    const raw = JSON.parse(readFileSync(evidencePath, "utf8")) as Record<
      string,
      unknown
    >;
    raw.result = "TAMPERED RESULT";
    writeFileSync(evidencePath, JSON.stringify(raw, null, 2));

    const report = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-tamper",
    });
    expect(report.outcome).toBe("verification_false");
    expect(report.ok).toBe(false);
    expect(report.checks.some((c) => c.id === "content-digest" && !c.ok)).toBe(
      true,
    );
  });

  it("rejects stale evidence", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-stale",
      plaintext: "stale-me",
    });
    const report = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-stale",
      maxAgeMs: 1,
      nowMs: Date.parse(run.evidence.updatedAt) + 60_000,
    });
    expect(report.outcome).toBe("input_rejected");
    expect(report.detail).toMatch(/stale/i);
  });

  it("rejects mismatched operation id", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-real",
      plaintext: "mismatch",
    });
    const report = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-wrong",
    });
    expect(report.outcome).toBe("input_rejected");
    expect(report.detail).toMatch(/operationId mismatch/i);
  });
});

describe("migration assurance — no secrets in exported evidence", () => {
  it("keeps private keyring out of evidence/manifest exports", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "secret-scan",
    });
    const evidenceText = readFileSync(
      path.join(run.storePath, "evidence.json"),
      "utf8",
    );
    const manifestText = readFileSync(
      path.join(run.storePath, "manifest.json"),
      "utf8",
    );
    expect(evidenceText).not.toMatch(/PRIVATE KEY/);
    expect(evidenceText).not.toMatch(/secretKeyB64/);
    expect(manifestText).not.toMatch(/PRIVATE KEY/);
    expect(manifestText).not.toMatch(/secretKeyB64/);
    expect(run.manifest.secretsExported).toBe(false);

    // Private material exists only under private/
    const priv = path.join(run.storePath, "private", "keyring.json");
    expect(existsSync(priv)).toBe(true);
    expect(readFileSync(priv, "utf8")).toMatch(/PRIVATE KEY/);

    const verify = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: run.operationId,
    });
    expect(verify.outcome).toBe("verification_true");
    expect(verify.secretsFound).toBe(false);
  });
});

describe("migration assurance — in-process crash signal still distinct from durable path", () => {
  it("records crashed status when crashAfterStage fires in-process", () => {
    const root = tmpRoot();
    const crashed = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      plaintext: "in-process-crash",
      crashAfterStage: "checkpoint",
    });
    expect(crashed.status).toBe("crashed");
    expect(crashed.crashSignal).toBe("checkpoint");

    const resumed = resumeAssuranceRun(crashed.storePath);
    expect(resumed.status).toBe("completed");

    const rolled = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root: tmpRoot(),
      plaintext: "then-rollback",
      crashAfterStage: "legacy-seal",
    });
    expect(rolled.status).toBe("crashed");
    const after = rollbackAssuranceRun(rolled.storePath);
    expect(after.status).toBe("rolled-back");
    expect(after.rollback?.plaintext).toBe("then-rollback");
  });
});

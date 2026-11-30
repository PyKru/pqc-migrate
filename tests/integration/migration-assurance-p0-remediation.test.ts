/**
 * P0 Security Remediation & regression tests.
 * Release criteria: zero High/Critical — path containment, authenticity,
 * independent policy verification, durable commit, skipLock gate.
 */
import { describe, expect, it } from "vitest";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  runAssuranceMigration,
  createAssuranceRunDir,
  verifyAssuranceStore,
  writePrivateKeyring,
  acquireStoreLock,
  AssurancePathError,
  assertSafeRunId,
  containedStorePath,
  verifyDurableCommit,
  readTrustReceipt,
} from "../../migration/assurance";
import { createHybridKeyring } from "../../core/crypto";
import { attachCanonicalDigest } from "../../core/interop/external/hash";
import { createHash } from "node:crypto";
import { labSubjectBinding } from "../../migration/assurance/subject-binding";

function tmpRoot(): string {
  return mkdtempSync(path.join(tmpdir(), "pqc-p0-"));
}

describe("P0 — path traversal containment", () => {
  it("rejects runId with path separators and ..", () => {
    expect(() => assertSafeRunId("../escape")).toThrow(AssurancePathError);
    expect(() => assertSafeRunId("a/b")).toThrow(AssurancePathError);
    expect(() => assertSafeRunId("..")).toThrow(AssurancePathError);
    expect(() =>
      createAssuranceRunDir({ root: tmpRoot(), runId: "../escape-run" }),
    ).toThrow(AssurancePathError);
  });

  it("containedStorePath stays under root", () => {
    const root = tmpRoot();
    const store = containedStorePath(root, "safe-run-1");
    expect(store.startsWith(root + path.sep)).toBe(true);
    expect(() => containedStorePath(root, "../x")).toThrow(AssurancePathError);
  });
});

describe("P0 — self-consistent forged evidence rejected", () => {
  it("rejects forged completed evidence without trust receipt", () => {
    const root = tmpRoot();
    const { storePath } = createAssuranceRunDir({ root });
    writePrivateKeyring(storePath, createHybridKeyring());
    const forgedDraft = {
      kind: "migration-assurance-evidence",
      schemaVersion: "1.0.0",
      packageVersion: "0.1.0",
      operationId: "forged-op",
      runId: path.basename(storePath),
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
        fingerprint: "deadbeef",
      },
      provider: {
        providerId: "noble-post-quantum",
        keyringPublicFingerprint: "00",
        keyringId: "fake",
        kemId: "ML-KEM-768",
        signatureId: "ML-DSA-65",
      },
      state: {
        legacyBlobSha256: "11".repeat(32),
        hybridEnvelopeSha256: "22".repeat(32),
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
      subjectBinding: labSubjectBinding("forged-p0"),
    };
    const forged = attachCanonicalDigest(forgedDraft);
    writeFileSync(
      path.join(storePath, "evidence.json"),
      JSON.stringify(forged, null, 2),
    );
    writeFileSync(
      path.join(storePath, "manifest.json"),
      JSON.stringify(
        {
          kind: "migration-assurance-run",
          schemaVersion: "1.0.0",
          packageVersion: "0.1.0",
          runId: path.basename(storePath),
          operationId: "forged-op",
          createdAt: forged.createdAt,
          storePath,
          stagesCompleted: ["complete"],
          lastDurableStage: "complete",
          status: "completed",
          artifactHashes: {
            "evidence.json": createHash("sha256")
              .update(readFileSync(path.join(storePath, "evidence.json")))
              .digest("hex"),
          },
          evidenceContentSha256: forged.contentSha256,
          subjectBinding: forged.subjectBinding,
          secretsExported: false,
        },
        null,
        2,
      ),
    );
    const v = verifyAssuranceStore({
      storePath,
      expectedOperationId: "forged-op",
    });
    expect(v.ok).toBe(false);
    expect(v.outcome).toBe("verification_false");
    expect(
      v.checks.some(
        (c) =>
          (c.id === "trust-receipt" || c.id === "checkpoint-required") && !c.ok,
      ),
    ).toBe(true);
  });
});

describe("P0 — unauthorized policy-to-RSA rewrite rejected", () => {
  it("rejects self-consistent RSA negotiatedAlgorithm rewrite", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-policy-pin",
      plaintext: "policy-pin",
    });
    expect(run.status).toBe("completed");
    expect(existsSync(path.join(run.storePath, "private", "trust-receipt.json"))).toBe(
      true,
    );

    const ep = path.join(run.storePath, "evidence.json");
    const ev = JSON.parse(readFileSync(ep, "utf8")) as Record<string, unknown>;
    const policy = ev.policy as Record<string, unknown>;
    policy.negotiatedAlgorithm = "RSA-OAEP-SHA256";
    policy.negotiationOk = true;
    // Recompute fingerprint as runner would for the rewritten policy
    delete ev.contentSha256;
    delete ev.hashMetadata;
    ev.policy = policy;
    // Leave broken fingerprint — or recompute; either way RSA must fail live check
    const re = attachCanonicalDigest(ev);
    writeFileSync(ep, JSON.stringify(re, null, 2));
    const man = {
      ...JSON.parse(
        readFileSync(path.join(run.storePath, "manifest.json"), "utf8"),
      ),
      evidenceContentSha256: re.contentSha256,
      artifactHashes: {
        "evidence.json": createHash("sha256")
          .update(readFileSync(ep))
          .digest("hex"),
        "checkpoint.json": createHash("sha256")
          .update(readFileSync(path.join(run.storePath, "checkpoint.json")))
          .digest("hex"),
      },
    };
    writeFileSync(
      path.join(run.storePath, "manifest.json"),
      JSON.stringify(man, null, 2),
    );

    const v = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-policy-pin",
    });
    expect(v.ok).toBe(false);
    expect(
      v.checks.some(
        (c) =>
          (c.id === "independent-policy" || c.id === "trust-receipt") && !c.ok,
      ),
    ).toBe(true);
  });
});

describe("P1 — durable commit and skipLock gate", () => {
  it("writes durable-commit that matches artifact hashes", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-commit",
      plaintext: "commit-me",
    });
    const commit = verifyDurableCommit(run.storePath);
    expect(commit.ok).toBe(true);
    expect(readTrustReceipt(run.storePath)?.evidenceContentSha256).toBe(
      run.evidence.contentSha256,
    );
  });

  it("rejects skipLock without env allowlist", () => {
    const root = tmpRoot();
    const { storePath } = createAssuranceRunDir({ root });
    writePrivateKeyring(storePath, createHybridKeyring());
    const lock = acquireStoreLock(storePath);
    const prev = process.env.PQC_ASSURANCE_ALLOW_SKIP_LOCK;
    delete process.env.PQC_ASSURANCE_ALLOW_SKIP_LOCK;
    try {
      expect(() =>
        runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
          storePath,
          operationId: "op-skiplock",
          plaintext: "x",
          skipLock: true,
        }),
      ).toThrow(/PQC_ASSURANCE_ALLOW_SKIP_LOCK/);
    } finally {
      if (prev === undefined) delete process.env.PQC_ASSURANCE_ALLOW_SKIP_LOCK;
      else process.env.PQC_ASSURANCE_ALLOW_SKIP_LOCK = prev;
      lock.release();
    }
  });
});

describe("P0 — honest completed run still verifies", () => {
  it("trust receipt + policy + commit yield verification_true", () => {
    const root = tmpRoot();
    const run = runAssuranceMigration({
      subjectBinding: labSubjectBinding(),
      root,
      operationId: "op-honest",
      plaintext: "honest-payload",
    });
    const v = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-honest",
      expectedContentSha256: run.evidence.contentSha256,
    });
    expect(v.outcome).toBe("verification_true");
    expect(v.checks.find((c) => c.id === "trust-receipt")?.ok).toBe(true);
    expect(v.checks.find((c) => c.id === "independent-policy")?.ok).toBe(true);
    expect(v.checks.find((c) => c.id === "durable-commit")?.ok).toBe(true);
  });
});

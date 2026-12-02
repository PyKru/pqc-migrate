/**
 * MIG-ASSURE-READINESS-BIND — readiness demo ↔ migration/assurance evidence.
 */
import { describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  bindReadinessToAssurance,
  runMigrationReadinessDemo,
} from "../../migration/readiness";
import { verifyAssuranceStore } from "../../migration/assurance/verify";
import { readEvidence } from "../../migration/assurance/store";

describe("MIG-ASSURE-READINESS-BIND", () => {
  it("binds readiness demo to verifiable assurance store artifacts", async () => {
    const out = mkdtempSync(path.join(tmpdir(), "mig-ready-assure-"));
    const { report } = await runMigrationReadinessDemo({
      repoRoot: process.cwd(),
      estatePath: path.join(process.cwd(), "examples/migration-demo-app"),
      outDir: out,
    });

    expect(report.packageVersion).toBe("0.1.0");
    expect(report.ok).toBe(true);
    expect(report.assuranceBinding).not.toBeNull();
    expect(report.summary.assuranceEvidenceVerified).toBe(true);
    expect(report.assuranceBinding!.verifyOutcome).toBe("verification_true");
    expect(report.assuranceBinding!.evidenceContentSha256).toMatch(
      /^[a-f0-9]{64}$/,
    );
    expect(report.assuranceBinding!.policyFingerprint).toMatch(/^[a-f0-9]{64}$/);
    expect(report.assuranceBinding!.limitations.length).toBeGreaterThan(0);
    expect(
      report.assuranceBinding!.limitations.some((l) =>
        /ASSURE-P01-IR|P0\.1/.test(l),
      ),
    ).toBe(true);

    // Artifacts live under demo outDir only
    expect(report.assuranceBinding!.storePath.startsWith(out)).toBe(true);
    expect(existsSync(path.join(report.assuranceBinding!.storePath, "evidence.json"))).toBe(
      true,
    );
    expect(existsSync(path.join(report.assuranceBinding!.storePath, "manifest.json"))).toBe(
      true,
    );

    const independent = verifyAssuranceStore({
      storePath: report.assuranceBinding!.storePath,
      expectedOperationId: report.assuranceBinding!.operationId,
      expectedRunId: report.assuranceBinding!.runId,
      expectedContentSha256: report.assuranceBinding!.evidenceContentSha256,
    });
    expect(independent.outcome).toBe("verification_true");
    expect(independent.ok).toBe(true);

    const evidence = readEvidence(report.assuranceBinding!.storePath);
    expect(evidence.subjectBinding.synthetic).toBe(true);
    expect(evidence.policy.allowSilentDowngrade).toBe(false);

    // Fail-closed steps recorded on the readiness report
    const recovery = report.areas["failure-recovery"].steps;
    for (const id of [
      "assure-bound-operation-evidence",
      "assure-weaker-negotiation-fail-closed",
      "assure-missing-pin-fail-closed",
      "assure-wrong-operation-id-fail-closed",
    ]) {
      const step = recovery.find((s) => s.id === id);
      expect(step, id).toBeDefined();
      expect(step!.status).toBe("pass");
    }

    const hashes = JSON.parse(
      readFileSync(path.join(out, "artifact-hashes.json"), "utf8"),
    ) as { assurance?: { evidenceContentSha256?: string } };
    expect(hashes.assurance?.evidenceContentSha256).toBe(
      report.assuranceBinding!.evidenceContentSha256,
    );
  }, 180_000);

  it("fail-closed: wrong content pin and weaker negotiation", () => {
    const out = mkdtempSync(path.join(tmpdir(), "mig-bind-neg-"));
    const bind = bindReadinessToAssurance({
      outDir: out,
      demoId: "00000000-0000-4000-8000-000000000001",
      estatePath: path.join(process.cwd(), "examples/migration-demo-app"),
      plaintext: "bind-neg-test-payload",
    });

    expect(bind.ok).toBe(true);
    expect(bind.verify.outcome).toBe("verification_true");

    const wrongPin = verifyAssuranceStore({
      storePath: bind.storePath,
      expectedOperationId: bind.operationId,
      expectedContentSha256:
        "ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff",
    });
    expect(wrongPin.ok).toBe(false);
    expect(wrongPin.outcome).toBe("verification_false");

    const wrongOp = verifyAssuranceStore({
      storePath: bind.storePath,
      expectedOperationId: "foreign-operation",
    });
    expect(wrongOp.ok).toBe(false);
    expect(wrongOp.outcome).toBe("input_rejected");

    const weakerStep = bind.steps.find(
      (s) => s.id === "assure-weaker-negotiation-fail-closed",
    );
    expect(weakerStep?.status).toBe("pass");
  }, 120_000);
});

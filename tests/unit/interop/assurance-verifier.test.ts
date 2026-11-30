import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  runExternalInteropProgram,
  runIndependentEvidenceVerification,
  buildConsolidatedAssuranceSummary,
} from "../../../core/interop/external";
import { writeFileSync } from "node:fs";

describe("independent evidence assurance", () => {
  it("reproduces positives/negatives/hybrids, detects tamper/missing, builds summary", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "assurance-"));
    const built = await runExternalInteropProgram({
      repoRoot: process.cwd(),
      outDir: dir,
    });
    expect(built.manifest.packageVersion).toBe("0.1.0");

    const verified = await runIndependentEvidenceVerification({
      repoRoot: process.cwd(),
      artifactsDir: dir,
      outDir: dir,
      cleanEnvironment: true,
      invocation: "clean-environment unit-test verifier",
    });
    expect(verified.ok).toBe(true);
    expect(verified.report.reexecution.positiveCount).toBeGreaterThanOrEqual(12);
    expect(verified.report.reexecution.positiveMatch).toBe(true);
    expect(verified.report.reexecution.negativeMatch).toBe(true);
    expect(verified.report.reexecution.hybridMatch).toBe(true);
    expect(verified.report.provenance.checked).toBe(true);
    expect(
      verified.report.checks.some(
        (c) => c.id === "tamper-content-hash-detect" && c.status === "pass",
      ),
    ).toBe(true);
    expect(
      verified.report.checks.some(
        (c) => c.id === "missing-artifact-detect" && c.status === "pass",
      ),
    ).toBe(true);

    writeFileSync(
      path.join(dir, "gates-status.json"),
      JSON.stringify({ ok: true }),
    );
    const summary = buildConsolidatedAssuranceSummary({
      repoRoot: process.cwd(),
      artifactsDir: dir,
      outDir: dir,
    });
    expect(summary.summary.assuranceBoundary.isThirdPartyCertification).toBe(
      false,
    );
    expect(summary.summary.disclaimer).toBe(
      "This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.",
    );
    expect(summary.summary.assuranceBoundary.disclaimer).toBe(
      summary.summary.disclaimer,
    );
    expect(summary.summary.assuranceBoundary.isFips1403ValidationProof).toBe(
      false,
    );
    expect(summary.summary.ok).toBe(true);
    expect(
      summary.summary.criteria.every((c) => c.status === "pass"),
    ).toBe(true);
    expect(
      summary.summary.criteria.every(
        (c) => c.verificationRecords && c.verificationRecords.length > 0,
      ),
    ).toBe(true);
    expect(summary.summary.hybridClaims.independentHybridInteropClaimed).toBe(
      false,
    );
    expect(summary.summary.schemaVersion).toBe("1.1.0");
  }, 120_000);
});

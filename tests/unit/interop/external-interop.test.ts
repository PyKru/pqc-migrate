import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  buildCompatibilityMatrix,
  buildProviderInventory,
  evaluateOpenSslOqsExecution,
  runExternalInteropProgram,
  runKemInteropMatrix,
  runSigInteropMatrix,
  runNegativeInteropCases,
  verifyExternalInteropEvidence,
  verifyRejectsCorruptedManifest,
} from "../../../core/interop/external";
import { opensslPqInteropCell } from "../../../core/providers/openssl-provider";
import { getProvider } from "../../../core/providers/noble-provider";

describe("external interoperability program", () => {
  it("documents independent counterparts distinctly from noble lineage", () => {
    const inv = buildProviderInventory();
    const noble = inv.find((p) => p.id === "noble-post-quantum");
    const mlkem = inv.find((p) => p.id === "mlkem-js");
    const mldsa = inv.find((p) => p.id === "mldsa-wasm");
    const hsm = inv.find((p) => p.id === "hsm-sealed");
    const oqs = inv.find((p) => p.id === "oqs-openssl-provider");
    expect(noble?.independentOfNoble).toBe(false);
    expect(mlkem?.independentOfNoble).toBe(true);
    expect(mldsa?.independentOfNoble).toBe(true);
    expect(hsm?.independentOfNoble).toBe(false);
    expect(oqs?.independentOfNoble).toBe(true);
    expect(inv.every((p) => p.fips1403ModuleValidated === false)).toBe(true);

    const matrix = buildCompatibilityMatrix();
    expect(
      matrix.some(
        (c) =>
          c.sourceProvider === "noble-post-quantum" &&
          c.destinationProvider === "mlkem-js" &&
          c.independenceClaim === "independent",
      ),
    ).toBe(true);
  });

  it("runs genuine independent ML-KEM interop both directions", async () => {
    const results = await runKemInteropMatrix();
    const forward = results.filter((r) => r.direction === "forward");
    const reverse = results.filter((r) => r.direction === "reverse");
    expect(forward.length).toBe(3);
    expect(reverse.length).toBe(3);
    for (const r of results) {
      expect(r.secretsExported).toBe(false);
      expect(["passed", "skipped"]).toContain(r.outcome);
      if (r.outcome === "passed") {
        expect(r.lifecycle).toBe("passed");
      }
    }
    expect(results.every((r) => r.outcome === "passed")).toBe(true);
  });

  it("runs ML-DSA interop both directions where counterpart available", async () => {
    const results = await runSigInteropMatrix();
    expect(results.length).toBe(6);
    expect(results.every((r) => r.outcome === "passed")).toBe(true);
    expect(getProvider().id).toBe("noble-post-quantum");
  });

  it("keeps OpenSSL OQS detection separate from execution", () => {
    const exec = evaluateOpenSslOqsExecution();
    if (!exec.executedThroughOpenSsl) {
      expect(["passed"]).not.toContain(exec.lifecycle);
    }
    if (exec.lifecycle === "detected" || exec.lifecycle === "not_detected") {
      expect(exec.executedThroughOpenSsl).toBe(false);
    }
    const cell = opensslPqInteropCell();
    expect(cell.nobleKemOk).toBe(true);
    expect(cell.executedThroughOpenSsl === true ? cell.status === "pass" : true).toBe(
      true,
    );
    if (!cell.openSslPqPresent) {
      expect(["skipped"]).toContain(cell.status);
    }
  });

  it("negative cases stay visible and do not crash", async () => {
    const neg = await runNegativeInteropCases();
    expect(neg.some((r) => r.id === "neg-tampered-signature")).toBe(true);
    expect(neg.some((r) => r.id === "neg-unsupported-parameter-set")).toBe(true);
    expect(neg.every((r) => r.outcome !== undefined)).toBe(true);
    const tampered = neg.find((r) => r.id === "neg-tampered-signature");
    expect(tampered?.outcome).toBe("verification_false");
    expect(tampered?.negativeAssertionMet).toBe(true);
    const truncated = neg.find((r) => r.id === "neg-truncated-ciphertext");
    expect(truncated?.outcome).toBe("input_rejected");
  });

  it("builds verifiable evidence without secrets and rejects corruption", async () => {
    const tmp = mkdtempSync(path.join(tmpdir(), "ext-interop-"));
    const built = await runExternalInteropProgram({
      repoRoot: process.cwd(),
      outDir: tmp,
    });
    expect(built.manifest.packageVersion).toBe("0.1.0");
    expect(built.manifest.summary.failed).toBe(0);
    expect(built.manifest.opensslOqs.executedThroughOpenSsl).toBe(false);
    const verify = verifyExternalInteropEvidence(built.manifestPath);
    expect(verify.ok).toBe(true);

    const badDir = mkdtempSync(path.join(tmpdir(), "ext-interop-bad-"));
    expect(
      verifyRejectsCorruptedManifest(built.manifestPath, badDir),
    ).toBe(true);

    const body = JSON.stringify(built.manifest);
    expect(/BEGIN .*PRIVATE KEY|sharedSecret|secretKey/i.test(body)).toBe(
      false,
    );
  });
});

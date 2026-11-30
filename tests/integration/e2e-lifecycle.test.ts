import { describe, expect, it } from "vitest";
import path from "node:path";
import { runE2ELifecycle } from "../../migration/e2e/lifecycle";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { getOperationEvidence } from "../../core/evidence/operation-evidence";

describe("v0.1.0 E2E lifecycle integration", () => {
  const estate = path.resolve(__dirname, "../../examples/e2e-estate");

  it("runs DISCOVER→ASSESS→PROTECT→MIGRATE→VALIDATE→AUDIT without corrupting inventory", async () => {
    const result = await runE2ELifecycle(estate);
    expect(result.failures, result.failures.join("; ")).toEqual([]);
    expect(result.discoveryIds.length).toBeGreaterThan(0);
    expect(result.inventoryConsistent).toBe(true);
    expect(result.evidenceRetained).toBe(true);
    expect(result.assessmentReproducible).toBe(true);
    expect(result.recommendationsMatchPurpose).toBe(true);
    expect(result.cryptoValidated).toBe(true);
    expect(result.migrationRollbackOk).toBe(true);
    expect(result.reportFormats).toEqual({
      json: true,
      csv: true,
      html: true,
    });
    expect(result.evidenceCount).toBeGreaterThanOrEqual(5);
    expect(result.evidenceChain).toMatch(/^[a-f0-9]{64}$/);
    const evidence = getOperationEvidence(50);
    expect(JSON.stringify(evidence)).not.toMatch(
      /BEGIN .*PRIVATE|secretKey|sharedSecret/i,
    );
  });

  it("covers RSA-2048/3072/4096, ECC, expired, and refuses to treat malformed as valid", async () => {
    const certs = await inventoryCertificates(estate);
    const algs = certs.certificates.map((c) => c.publicKeyAlgorithm);
    expect(algs.some((a) => a.includes("2048"))).toBe(true);
    expect(algs.some((a) => a.includes("3072"))).toBe(true);
    expect(algs.some((a) => a.includes("4096"))).toBe(true);
    expect(algs.some((a) => a.startsWith("EC-"))).toBe(true);
    expect(certs.certificates.some((c) => c.daysUntilExpiry < 0)).toBe(true);
    // malformed PEM must not appear as a successful parse
    expect(
      certs.certificates.every((c) => !c.sourcePath.includes("malformed")),
    ).toBe(true);
    // signature algorithm distinct from public key algorithm field
    for (const c of certs.certificates) {
      expect(c.signatureAlgorithm).toBeTruthy();
      expect(c.publicKeyAlgorithm).toBeTruthy();
    }
  });
});

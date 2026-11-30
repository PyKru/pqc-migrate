import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { assessEnterpriseEstate } from "../../migration/estate/assess-enterprise";
import { softhsmAvailable, pkcs11CapabilityMatrix } from "../../core/providers/pkcs11-softhsm";

const root = path.resolve(__dirname, "../..");
const estate = path.join(root, "examples/enterprise-estate");

describe("v0.1.0 realistic enterprise test estate", () => {
  it("contains required PKI, TLS, SSH, historical, and HSM fixtures", () => {
    expect(existsSync(estate)).toBe(true);
    for (const rel of [
      "ca/corp-root-a.crt",
      "ca/corp-root-b.crt",
      "ca/intermediate-a.crt",
      "certs/leaf-rsa-2048-payment.crt",
      "certs/leaf-rsa-3072-api.crt",
      "certs/leaf-rsa-4096-codesign.crt",
      "certs/leaf-ecc-p256-vpn.crt",
      "certs/leaf-ecc-p384-iot.crt",
      "certs/expired-rsa-2048.crt",
      "bad/malformed.crt",
      "tls/nginx-tls12.conf",
      "tls/nginx-tls13.conf",
      "ssh/sshd_bastion.conf",
      "historical/archive-2019-customer-pii.json",
      "historical/archive-2020-payment-tokens.json",
      "hsm/pkcs11-softhsm.md",
      "MANIFEST.json",
    ]) {
      expect(existsSync(path.join(estate, rel)), rel).toBe(true);
    }
    const manifest = JSON.parse(
      readFileSync(path.join(estate, "MANIFEST.json"), "utf8"),
    ) as { privateKeysCommitted: boolean; productVersion: string };
    expect(manifest.productVersion).toBe("0.1.0");
    expect(manifest.privateKeysCommitted).toBe(false);

    const hist = JSON.parse(
      readFileSync(
        path.join(estate, "historical/archive-2019-customer-pii.json"),
        "utf8",
      ),
    ) as { legacyBlob: { ciphertext: string }; pattern: string };
    expect(hist.pattern).toBe("rsa-envelope");
    expect(hist.legacyBlob.ciphertext.length).toBeGreaterThan(20);
    expect(JSON.stringify(hist)).not.toMatch(/BEGIN .*PRIVATE KEY/i);
  });

  it("produces a coherent migration assessment across the whole estate", async () => {
    const result = await assessEnterpriseEstate(estate);
    expect(result.productVersion).toBe("0.1.0");
    expect(result.failures, JSON.stringify(result.failures)).toEqual([]);
    expect(result.coherent).toBe(true);
    expect(result.discoveryTotal).toBeGreaterThanOrEqual(10);
    expect(result.certificateCount).toBeGreaterThanOrEqual(6);
    expect(result.encryptedEnvelopeCandidates).toBeGreaterThanOrEqual(1);
    expect(result.sequencingWaves).toBeGreaterThanOrEqual(4);
    expect(result.executiveSummary.length).toBeGreaterThan(0);
    expect(result.coverage.rsa2048).toBe(true);
    expect(result.coverage.rsa3072).toBe(true);
    expect(result.coverage.rsa4096).toBe(true);
    expect(result.coverage.ecc).toBe(true);
    expect(result.coverage.multipleCas).toBe(true);
    expect(result.coverage.tls12).toBe(true);
    expect(result.coverage.tls13).toBe(true);
    expect(result.coverage.historicalEnvelopes).toBe(true);
    expect(result.coverage.pkcs11SoftHsm).toBe(true);
    const report = JSON.parse(result.reportJson) as {
      release: string;
      recommendations: unknown[];
    };
    expect(report.release).toBe("0.1.0");
    expect(report.recommendations.length).toBeGreaterThan(0);
  });

  it("documents SoftHSM as software PKCS#11 (not hardware)", () => {
    const matrix = pkcs11CapabilityMatrix();
    expect(matrix.hardwareBacked).toBe(false);
    expect(matrix.algorithms["ML-KEM"]).toBe("unsupported-by-softhsm");
    const soft = softhsmAvailable();
    // Availability depends on image; fixture + honesty always required
    expect(existsSync(path.join(estate, "hsm/capability-expected.json"))).toBe(
      true,
    );
    expect(soft.notes.some((n) => /software token/i.test(n))).toBe(true);
  });
});

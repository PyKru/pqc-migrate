import { describe, expect, it } from "vitest";
import { createServer } from "node:https";
import { generateKeyPairSync } from "node:crypto";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { discoverCryptoEstate } from "../../migration/discovery";
import { assessTlsEndpoint } from "../../infrastructure/tls/endpoint";
import {
  hsmProvisionKey,
  hsmPublicMaterial,
  hsmAssertNonExportable,
  createHsmProviderBundle,
  probePkcs11Module,
} from "../../core/providers/hsm-adapter";
import {
  kmsCreateKey,
  kmsEncapsulate,
  kmsDecapsulate,
  kmsAssertDescribeHasNoSecrets,
  kmsDescribeKey,
} from "../../core/providers/kms-adapter";
import { readFileSync } from "node:fs";

describe("closed limitations", () => {
  it("deep discovery finds manifests and API usage without executing estate code", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "pqc-deep-"));
    writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({
        dependencies: { "@noble/post-quantum": "0.7.1", jsonwebtoken: "9.0.0" },
      }),
    );
    mkdirSync(path.join(dir, "src"));
    writeFileSync(
      path.join(dir, "src", "crypto-app.ts"),
      `import crypto from "node:crypto";\ncrypto.publicEncrypt(key, buf);\n`,
    );
    const report = await discoverCryptoEstate(dir, { deep: true });
    expect(report.dependencies.some((d) => /PQC-library|JWT-crypto/i.test(d.algorithm))).toBe(
      true,
    );
    expect(report.dependencies.some((d) => d.algorithm === "RSA-OAEP-API")).toBe(true);
    expect(report.readOnly).toBe(true);
  });

  it("TLS endpoint performs multi-connection cipher audit under budget", async () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    // minimal self-signed via openssl-less approach: use createServer with key/cert from forge?
    // Generate with openssl in shell for cert
    const dir = mkdtempSync(path.join(tmpdir(), "pqc-tls-"));
    const { execSync } = await import("node:child_process");
    execSync(
      `openssl req -x509 -newkey rsa:2048 -keyout ${dir}/k.pem -out ${dir}/c.pem -days 1 -nodes -subj /CN=localhost`,
      { stdio: "pipe" },
    );
    const key = readFileSync(`${dir}/k.pem`);
    const cert = readFileSync(`${dir}/c.pem`);
    void publicKey;
    void privateKey;

    const server = createServer({ key, cert }, (_req, res) => {
      res.end("ok");
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("no port");
    const assessment = await assessTlsEndpoint({
      host: "127.0.0.1",
      port: addr.port,
      maxConnections: 8,
      minIntervalMs: 20,
      timeoutMs: 3000,
    });
    server.close();
    expect(assessment.auditMode).toBe("multi-connection-cipher-audit");
    expect(assessment.connectionBudget.used).toBeGreaterThan(1);
    expect(assessment.observed.probes.length).toBeGreaterThan(1);
    expect(assessment.observed.protocolsAccepted.length).toBeGreaterThan(0);
    expect(assessment.notes.some((n) => n.includes("Connection budget"))).toBe(true);
  });

  it("sealed HSM never exports secrets and can decapsulate by handle", () => {
    process.env.PQC_HSM_STORE_DIR = mkdtempSync(path.join(tmpdir(), "pqc-hsm-"));
    const handle = hsmProvisionKey("test-slot");
    expect(hsmAssertNonExportable(handle)).toBe(true);
    const pub = hsmPublicMaterial(handle);
    expect(JSON.stringify(pub)).not.toMatch(/secretKey|PRIVATE KEY/i);
    const bundle = createHsmProviderBundle(handle);
    const { cipherText, sharedSecret } = bundle
      .kem()
      .encapsulate(pub.kemPublicKey);
    const ss2 = bundle.kem().decapsulate(cipherText, new Uint8Array());
    expect(Buffer.from(ss2).equals(Buffer.from(sharedSecret))).toBe(true);
    expect(probePkcs11Module().notes.length).toBeGreaterThan(0);
  });

  it("sealed KMS keeps secrets inside boundary", () => {
    process.env.PQC_KMS_STORE_DIR = mkdtempSync(path.join(tmpdir(), "pqc-kms-"));
    const alias = `alias-${Date.now()}`;
    const created = kmsCreateKey(alias);
    expect(created.exportable).toBe(false);
    expect(kmsAssertDescribeHasNoSecrets(alias)).toBe(true);
    expect(JSON.stringify(kmsDescribeKey(alias))).not.toMatch(/secretKey|sealedSecret/i);
    const { cipherText, sharedSecret } = kmsEncapsulate(alias);
    const ss2 = kmsDecapsulate(alias, cipherText);
    expect(Buffer.from(ss2).equals(Buffer.from(sharedSecret))).toBe(true);
  });

  it("certification readiness doc refuses product certification claims", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../docs/security/certification-readiness.md"),
      "utf8",
    );
    expect(body).toMatch(/not a production-certified/i);
    expect(body).toMatch(/Not claimed/);
  });
});

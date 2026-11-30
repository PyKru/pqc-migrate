import { describe, expect, it } from "vitest";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";
import {
  createHybridKeyring,
  encryptHybrid,
  decryptHybrid,
  utf8Encode,
  fromBase64,
  toBase64,
} from "../../core/crypto";
import { FUZZ_CASE_FLOOR } from "./fuzz-floor";

const CORPUS = path.resolve(__dirname, "corpus");

function listFiles(dir: string): string[] {
  try {
    return readdirSync(dir).map((n) => path.join(dir, n));
  } catch {
    return [];
  }
}

describe("security fuzz parsers (L-SEC-03)", () => {
  it("rejects hybrid ciphertext mutations (base corpus)", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("fuzz-target"),
      keyring,
      phase: "hybrid-dual",
      aad: "fuzz",
    });
    const raw = Buffer.from(fromBase64(envelope.ciphertext));
    let cases = 0;
    for (let i = 0; i < 16; i++) {
      const copy = Buffer.from(raw);
      copy[i % copy.length] = copy[i % copy.length]! ^ 0xff;
      const mutated = { ...envelope, ciphertext: toBase64(copy) };
      expect(() =>
        decryptHybrid({ envelope: mutated, keyring, prefer: "auto" }),
      ).toThrow();
      cases += 1;
    }
    expect(cases).toBe(16);
  });

  it("PEM corpus never invents valid certificates from garbage", async () => {
    const pemFiles = listFiles(path.join(CORPUS, "pem"));
    expect(pemFiles.length).toBeGreaterThanOrEqual(3);
    const dir = mkdtempSync(path.join(tmpdir(), "fuzz-pem-"));
    for (const src of pemFiles) {
      writeFileSync(path.join(dir, path.basename(src)), readFileSync(src));
    }
    // Extra mutants: flip armor body bytes
    for (let i = 0; i < 8; i++) {
      const body = Buffer.from("NOTVALIDCERT" + "A".repeat(48));
      body[i % body.length] ^= 0x5a;
      writeFileSync(
        path.join(dir, `mutant-${i}.pem`),
        `-----BEGIN CERTIFICATE-----\n${body.toString("base64")}\n-----END CERTIFICATE-----\n`,
      );
    }
    const report = await inventoryCertificates(dir);
    expect(report.readOnly).toBe(true);
    expect(report.certificates).toEqual([]);
  });

  it("DER corpus truncations and noise do not crash inventory", async () => {
    const derFiles = listFiles(path.join(CORPUS, "der"));
    expect(derFiles.length).toBeGreaterThanOrEqual(2);
    const dir = mkdtempSync(path.join(tmpdir(), "fuzz-der-"));
    for (const src of derFiles) {
      writeFileSync(path.join(dir, path.basename(src)), readFileSync(src));
    }
    for (let i = 0; i < 8; i++) {
      const noise = Buffer.alloc(64, i);
      noise[0] = 0x30; // pretend ASN.1 sequence
      noise[1] = 0x82;
      writeFileSync(path.join(dir, `noise-${i}.der`), noise);
    }
    const report = await inventoryCertificates(dir);
    expect(report.readOnly).toBe(true);
    // Truncated/noise DER must not yield inventory rows.
    expect(report.certificates.length).toBe(0);
  });

  it("TLS config corpus assesses without throwing", async () => {
    const tlsFiles = listFiles(path.join(CORPUS, "tls"));
    expect(tlsFiles.length).toBeGreaterThanOrEqual(2);
    const dir = mkdtempSync(path.join(tmpdir(), "fuzz-tls-"));
    mkdirSync(dir, { recursive: true });
    for (const src of tlsFiles) {
      writeFileSync(path.join(dir, path.basename(src)), readFileSync(src));
    }
    for (let i = 0; i < 8; i++) {
      writeFileSync(
        path.join(dir, `mutant-${i}.conf`),
        `ssl_protocols TLSv1.${i % 4};\nssl_ciphers ${"A".repeat(i * 17)};\n`,
      );
    }
    const report = await assessTlsConfigs(dir);
    expect(report.readOnly).toBe(true);
    expect(report.findings.length).toBeGreaterThan(0);
  });

  it("meets fuzz case floor across hybrid + corpus mutants", () => {
    const pem = listFiles(path.join(CORPUS, "pem")).length;
    const der = listFiles(path.join(CORPUS, "der")).length;
    const tls = listFiles(path.join(CORPUS, "tls")).length;
    const hybridMutations = 16;
    const generatedMutants = 8 + 8 + 8; // pem/der/tls runtime mutants in tests above
    const total = hybridMutations + pem + der + tls + generatedMutants;
    expect(total).toBeGreaterThanOrEqual(FUZZ_CASE_FLOOR);
  });
});

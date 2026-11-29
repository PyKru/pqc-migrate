import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CryptoMigrationError,
  createHybridKeyring,
  decryptHybrid,
  encryptHybrid,
  signHybrid,
  utf8Encode,
  verifyHybrid,
  aesGcmDecrypt,
  generateDek,
  generateNonce,
  generateHybridKemKeyPair,
  hybridKemEncapsulate,
  hybridKemDecapsulate,
} from "../../core/crypto";
import {
  createDefaultPolicy,
  enforceNegotiation,
  requireAuthorization,
} from "../../core/policy-engine";
import {
  hsmPublicMaterial,
  kmsDecapsulate,
  kmsDescribeKey,
} from "../../core/providers";
import { discoverCryptoEstate } from "../../migration/discovery";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
} from "../../migration/execution";

describe("negative / edge: hybrid envelopes", () => {
  it("fails decrypt when ciphertext is tampered", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("secret"),
      keyring,
      phase: "hybrid-dual",
      aad: "edge",
    });
    const raw = Buffer.from(envelope.ciphertext, "base64");
    raw[0] ^= 0xff;
    envelope.ciphertext = raw.toString("base64");

    expect(() =>
      decryptHybrid({ envelope, keyring, prefer: "auto" }),
    ).toThrow(CryptoMigrationError);
  });

  it("fails decrypt when AAD does not match", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("secret"),
      keyring,
      phase: "hybrid-dual",
      aad: "expected-aad",
    });
    envelope.aad = "wrong-aad";

    expect(() =>
      decryptHybrid({ envelope, keyring, prefer: "auto" }),
    ).toThrow(/AES-GCM|DECRYPT_FAILED|authentication/i);
  });

  it("fails when RSA path is forced but envelope is pq-only", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("pq"),
      keyring,
      phase: "pq-only",
    });
    expect(envelope.rsaWrappedDek).toBeUndefined();
    expect(() =>
      decryptHybrid({ envelope, keyring, prefer: "rsa" }),
    ).toThrow(CryptoMigrationError);
  });

  it("fails decrypt with a different keyring", () => {
    const a = createHybridKeyring();
    const b = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("bound-to-a"),
      keyring: a,
      phase: "hybrid-dual",
    });
    expect(() =>
      decryptHybrid({ envelope, keyring: b, prefer: "auto" }),
    ).toThrow(CryptoMigrationError);
  });

  it("rejects unsupported envelope version", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("v"),
      keyring,
      phase: "hybrid-dual",
    });
    // @ts-expect-error intentional invalid version for negative test
    envelope.v = 99;
    expect(() => decryptHybrid({ envelope, keyring })).toThrow(
      /Unsupported envelope version/,
    );
  });

  it("rejects truncated pqWrappedDek blobs during prefer=pq", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("x"),
      keyring,
      phase: "hybrid-dual",
    });
    envelope.pqWrappedDek = Buffer.from([1, 2, 3]).toString("base64");
    // RSA path still present — prefer pq should fail over to RSA and succeed.
    // Force failure by stripping RSA path too.
    delete envelope.rsaWrappedDek;
    expect(() =>
      decryptHybrid({ envelope, keyring, prefer: "pq" }),
    ).toThrow(CryptoMigrationError);
  });
});

describe("negative / edge: signatures", () => {
  it("fails require=both when PQ half is corrupted", () => {
    const keyring = createHybridKeyring();
    const message = utf8Encode("attestation");
    const signature = signHybrid({
      message,
      keyring,
      phase: "hybrid-dual",
    });
    const bytes = Buffer.from(signature.pqSignature!, "base64");
    bytes[10] ^= 0xff;
    signature.pqSignature = bytes.toString("base64");

    const result = verifyHybrid({
      message,
      signature,
      keyring,
      require: "both",
    });
    expect(result.valid).toBe(false);
    expect(result.rsaValid).toBe(true);
    expect(result.pqValid).toBe(false);
  });

  it("fails verification when message is altered", () => {
    const keyring = createHybridKeyring();
    const signature = signHybrid({
      message: utf8Encode("original"),
      keyring,
      phase: "hybrid-dual",
    });
    const result = verifyHybrid({
      message: utf8Encode("altered"),
      signature,
      keyring,
      require: "any",
    });
    expect(result.valid).toBe(false);
  });

  it("fails require=rsa when only PQ signature exists", () => {
    const keyring = createHybridKeyring();
    const message = utf8Encode("pq-sign");
    const signature = signHybrid({
      message,
      keyring,
      phase: "pq-only",
    });
    expect(signature.rsaSignature).toBeUndefined();
    const result = verifyHybrid({
      message,
      signature,
      keyring,
      require: "rsa",
    });
    expect(result.valid).toBe(false);
    expect(result.pqValid).toBe(true);
  });
});

describe("negative / edge: migration authorization", () => {
  it("rejects migrate target rsa-legacy", () => {
    const keyring = createHybridKeyring();
    const legacy = sealLegacyRsaDemo(utf8Encode("x"), keyring);
    expect(() =>
      migrateLegacyBlob({
        legacy,
        keyring,
        targetPhase: "rsa-legacy",
        authorize: true,
      }),
    ).toThrow(/hybrid-dual or later/);
  });

  it("rejects pq-only without authorization", () => {
    const keyring = createHybridKeyring();
    const legacy = sealLegacyRsaDemo(utf8Encode("x"), keyring);
    expect(() =>
      migrateLegacyBlob({
        legacy,
        keyring,
        targetPhase: "pq-only",
        authorize: false,
        dryRun: false,
      }),
    ).toThrow(/explicit authorization|UNAUTHORIZED/i);
  });

  it("fails on garbage legacy ciphertext", () => {
    const keyring = createHybridKeyring();
    expect(() =>
      migrateLegacyBlob({
        legacy: {
          ciphertext: Buffer.from("not-rsa").toString("base64"),
          padding: "oaep-sha256",
        },
        keyring,
        targetPhase: "hybrid-dual",
        authorize: false,
      }),
    ).toThrow(/Failed to unwrap legacy RSA/);
  });

  it("requireAuthorization throws when not approved", () => {
    expect(() =>
      requireAuthorization({
        action: "migration.execute",
        authorized: false,
      }),
    ).toThrow(/Authorization required/);
  });
});

describe("negative / edge: policy downgrades", () => {
  it("denies explicit downgrade without reason even if allowlisted", () => {
    const policy = createDefaultPolicy();
    policy.allowExplicitDowngrade = true;
    policy.allowedDowngrades.push({
      from: "ML-KEM-768",
      to: "ML-KEM-512",
    });
    const result = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "ML-KEM-512",
      // no reason
    });
    expect(result.ok).toBe(false);
  });

  it("denies non-allowlisted pair even with reason", () => {
    const policy = createDefaultPolicy();
    policy.allowExplicitDowngrade = true;
    const result = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "ML-KEM-512",
      reason: "pilot",
    });
    expect(result.ok).toBe(false);
  });

  it("allows equal requested/negotiated without audit noise for strength", () => {
    const policy = createDefaultPolicy();
    const result = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "ML-KEM-768",
    });
    expect(result.ok).toBe(true);
    expect(policy.auditLog.length).toBe(0);
  });
});

describe("negative / edge: discovery & helpers", () => {
  it("returns empty discovery for an empty directory", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "pqmf-empty-"));
    const report = await discoverCryptoEstate(dir);
    expect(report.readOnly).toBe(true);
    expect(report.summary.total).toBe(0);
  });

  it("ignores unreadable paths without throwing", async () => {
    const report = await discoverCryptoEstate(
      path.join(tmpdir(), "pqmf-does-not-exist-" + Date.now()),
    );
    expect(report.dependencies).toEqual([]);
  });

  it("discovers RSA references from a minimal fixture file", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "pqmf-rsa-"));
    await writeFile(
      path.join(dir, "note.md"),
      "Uses RSA-1024 for legacy wrap only.\n",
    );
    const report = await discoverCryptoEstate(dir);
    expect(report.summary.rsaCount).toBeGreaterThan(0);
  });

  it("rejects AES-GCM ciphertext shorter than the tag", () => {
    expect(() =>
      aesGcmDecrypt(generateDek(), generateNonce(), new Uint8Array(8)),
    ).toThrow(/too short/i);
  });
});

describe("negative / edge: hybrid KEM and providers", () => {
  it("fails hybrid KEM decapsulation with wrong ECDH secret", () => {
    const recipient = generateHybridKemKeyPair();
    const other = generateHybridKemKeyPair();
    const { ciphertext } = hybridKemEncapsulate({
      recipientEcdhPublicKey: recipient.ecdhPublicKey,
      recipientMlkemPublicKey: recipient.mlkemPublicKey,
    });
    const wrong = hybridKemDecapsulate({
      ciphertext,
      recipientEcdhSecretKey: other.ecdhSecretKey,
      recipientMlkemSecretKey: recipient.mlkemSecretKey,
    });
    const right = hybridKemDecapsulate({
      ciphertext,
      recipientEcdhSecretKey: recipient.ecdhSecretKey,
      recipientMlkemSecretKey: recipient.mlkemSecretKey,
    });
    expect(Buffer.from(wrong).equals(Buffer.from(right))).toBe(false);
  });

  it("throws on unknown HSM handle and KMS alias", () => {
    expect(() => hsmPublicMaterial("hsm:missing")).toThrow(/Unknown HSM/);
    expect(() => kmsDescribeKey("missing-alias")).toThrow(/Unknown KMS/);
    expect(() =>
      kmsDecapsulate("missing-alias", new Uint8Array(32)),
    ).toThrow(/Unknown KMS/);
  });
});

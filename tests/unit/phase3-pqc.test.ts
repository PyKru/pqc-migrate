import { describe, expect, it } from "vitest";
import {
  evaluateSlhDsa,
  generateHybridKemKeyPair,
  hybridKemDecapsulate,
  hybridKemEncapsulate,
} from "../../core/crypto";
import {
  createDefaultPolicy,
  enforceNegotiation,
} from "../../core/policy-engine";
import {
  createHsmProviderBundle,
  hsmProvisionKey,
  hsmPublicMaterial,
  kmsCreateKey,
  kmsDecapsulate,
  kmsEncapsulate,
  kmsDescribeKey,
} from "../../core/providers";

describe("phase 3 deeper PQC integration", () => {
  // SLH-DSA-SHA2-128s sign is hash-heavy; V8 coverage on shared CI runners
  // routinely exceeds 30s (observed ~36s). Keep a generous per-test budget.
  it(
    "evaluates SLH-DSA round-trip",
    () => {
      const report = evaluateSlhDsa("phase3");
      expect(report.status).toBe("evaluation");
      expect(report.roundTripOk).toBe(true);
      expect(report.signatureBytes).toBeGreaterThan(1000);
    },
    120_000,
  );

  it("establishes X25519 + ML-KEM hybrid shared secret via HKDF combiner", () => {
    const keys = generateHybridKemKeyPair("ML-KEM-768");
    const { ciphertext, sharedSecret } = hybridKemEncapsulate({
      recipientEcdhPublicKey: keys.ecdhPublicKey,
      recipientMlkemPublicKey: keys.mlkemPublicKey,
    });
    const recovered = hybridKemDecapsulate({
      ciphertext,
      recipientEcdhSecretKey: keys.ecdhSecretKey,
      recipientMlkemSecretKey: keys.mlkemSecretKey,
    });
    expect(Buffer.from(sharedSecret).equals(Buffer.from(recovered))).toBe(true);
    expect(ciphertext.classical).toBe("X25519");
  });

  it("simulates HSM and KMS adapters without exposing private keys in describe APIs", () => {
    const handle = hsmProvisionKey("test-slot");
    const pub = hsmPublicMaterial(handle);
    expect(pub.handle).toBe(handle);
    expect(pub.kemPublicKey.length).toBeGreaterThan(0);
    expect(createHsmProviderBundle(handle).id).toContain("hsm-sealed");

    const alias = `test/${Date.now()}`;
    const created = kmsCreateKey(alias);
    expect(created.publicKey.length).toBeGreaterThan(0);
    const described = kmsDescribeKey(alias);
    expect(described).not.toHaveProperty("secretKey");
    const { cipherText } = kmsEncapsulate(alias);
    expect(kmsDecapsulate(alias, cipherText).length).toBe(32);
  });

  it("blocks silent downgrades and audits explicit ones", () => {
    const policy = createDefaultPolicy();
    const denied = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "RSA-OAEP-SHA256",
    });
    expect(denied.ok).toBe(false);

    policy.allowExplicitDowngrade = true;
    policy.allowedDowngrades.push({ from: "ML-KEM-768", to: "ML-KEM-512" });
    const allowed = enforceNegotiation(policy, {
      requested: "ML-KEM-768",
      negotiated: "ML-KEM-512",
      reason: "legacy client pilot",
    });
    expect(allowed.ok).toBe(true);
    expect(policy.auditLog[0]?.allowed).toBe(true);
  });
});

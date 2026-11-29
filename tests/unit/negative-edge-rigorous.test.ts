import { describe, expect, it } from "vitest";
import {
  CryptoMigrationError,
  createHybridKeyring,
  decryptHybrid,
  encryptHybrid,
  signHybrid,
  utf8Encode,
  verifyHybrid,
} from "../../core/crypto";
import {
  ALGORITHM_REGISTRY,
  assertApprovedOrLegacy,
  getAlgorithm,
} from "../../core/algorithm-registry";
import {
  assertMeetsMinimum,
  createDefaultPolicy,
  enforceNegotiation,
} from "../../core/policy-engine";
import { loadRiskWeights } from "../../migration/assessment";
import { POST as signPost } from "../../src/app/api/sign/route";
import { POST as reportPost } from "../../src/app/api/report/route";
import { resetMigrationState } from "../../src/lib/migration-store";

function jsonRequest(body: unknown) {
  return new Request("http://localhost/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("negative / edge rigorous: crypto boundaries", () => {
  it("round-trips empty plaintext but rejects missing PQ path when forced", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode(""),
      keyring,
      phase: "rsa-legacy",
    });
    expect(
      Buffer.from(decryptHybrid({ envelope, keyring, prefer: "rsa" })).toString(),
    ).toBe("");
    expect(() =>
      decryptHybrid({ envelope, keyring, prefer: "pq" }),
    ).toThrow(CryptoMigrationError);
  });

  it("stripping both wrap paths makes decrypt fail", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("x"),
      keyring,
      phase: "hybrid-dual",
    });
    delete envelope.rsaWrappedDek;
    delete envelope.pqCiphertext;
    delete envelope.pqWrappedDek;
    expect(() =>
      decryptHybrid({ envelope, keyring, prefer: "auto" }),
    ).toThrow(/Unable to recover DEK/);
  });

  it("nonce truncation fails authentication", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("x"),
      keyring,
      phase: "hybrid-dual",
    });
    envelope.nonce = Buffer.from([1, 2, 3]).toString("base64");
    expect(() =>
      decryptHybrid({ envelope, keyring, prefer: "auto" }),
    ).toThrow(CryptoMigrationError);
  });

  it("require=pq fails when PQ signature removed", () => {
    const keyring = createHybridKeyring();
    const message = utf8Encode("m");
    const signature = signHybrid({ message, keyring, phase: "hybrid-dual" });
    delete signature.pqSignature;
    expect(
      verifyHybrid({ message, signature, keyring, require: "pq" }).valid,
    ).toBe(false);
    expect(
      verifyHybrid({ message, signature, keyring, require: "rsa" }).valid,
    ).toBe(true);
  });
});

describe("negative / edge rigorous: policy & registry", () => {
  it("assertMeetsMinimum rejects below-policy algorithms", () => {
    const policy = createDefaultPolicy();
    expect(() => assertMeetsMinimum(policy, "kem", "RSA-OAEP-SHA256")).toThrow(
      /below policy minimum/,
    );
    expect(() => assertMeetsMinimum(policy, "kem", "ML-KEM-768")).not.toThrow();
  });

  it("evaluation-only algorithms are blocked by assertApprovedOrLegacy", () => {
    expect(() => assertApprovedOrLegacy("SLH-DSA-SHA2-128s")).toThrow(
      /evaluation-only/,
    );
    expect(assertApprovedOrLegacy("ML-KEM-768").status).toBe("approved");
    expect(getAlgorithm("nope")).toBeUndefined();
    expect(ALGORITHM_REGISTRY.length).toBeGreaterThan(5);
  });

  it("upgrade negotiations are allowed without audit entries", () => {
    const policy = createDefaultPolicy();
    const result = enforceNegotiation(policy, {
      requested: "ML-KEM-512",
      negotiated: "ML-KEM-768",
    });
    expect(result.ok).toBe(true);
    expect(policy.auditLog.length).toBe(0);
  });
});

describe("negative / edge rigorous: config & API", () => {
  it("loadRiskWeights normalizes configured weights to 1.0", async () => {
    const weights = await loadRiskWeights("examples/config/risk-weights.json");
    const sum =
      weights.rsaDependency +
      weights.sensitivity +
      weights.keySizePenalty +
      weights.exposureHint +
      weights.complexity +
      weights.hndlLifetime;
    expect(sum).toBeCloseTo(1, 5);
  });

  it("sign API rejects missing message", async () => {
    resetMigrationState();
    const res = await signPost(jsonRequest({}));
    expect(res.status).toBe(400);
  });

  it("report API rejects absolute path escape", async () => {
    resetMigrationState();
    const res = await reportPost(jsonRequest({ path: "/etc" }));
    expect(res.status).toBe(400);
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  createHybridKeyring,
  encryptHybrid,
  utf8Encode,
  sealKeyring,
  unsealKeyring,
  assertNoSecretLeak,
  publicKeyringView,
  buildHybridCombinerVectors,
  verifyHybridCombinerVector,
  naiveConcatDiffers,
} from "../../core/crypto";
import {
  createMigrationCheckpoint,
  restoreFromCheckpoint,
} from "../../migration/rollback";
import { sealLegacyRsaDemo, migrateLegacyBlob } from "../../migration/execution";
import { runCertificateInteropHarness } from "../../infrastructure/certificates/interop";
import { runBenchmarks } from "../../benchmarks/run";
import { verifySecurityClaims } from "../../core/security-assessment/verify-claims";
import { discoverCryptoEstate } from "../../migration/discovery";
import { promises as fs } from "node:fs";
import os from "node:os";

describe("DoD gap fill — keyring seal", () => {
  it("seals and restores secrets without leaking in public view", () => {
    const keyring = createHybridKeyring();
    const sealed = sealKeyring(keyring, "test-pass-phrase");
    assertNoSecretLeak(sealed.publicView);
    assertNoSecretLeak(publicKeyringView(keyring));

    const shell = {
      ...keyring,
      rsa: { ...keyring.rsa, privateKeyPem: "REDACTED" },
      kem: { ...keyring.kem, secretKeyB64: "REDACTED" },
      sign: { ...keyring.sign, secretKeyB64: "REDACTED" },
    };
    const restored = unsealKeyring(sealed, "test-pass-phrase", shell);
    expect(restored.rsa.privateKeyPem).toContain("PRIVATE KEY");

    const env = encryptHybrid({
      plaintext: utf8Encode("sealed-ok"),
      keyring: restored,
      phase: "hybrid-dual",
      aad: "seal-test",
    });
    expect(env.rsaWrappedDek).toBeTruthy();
  });

  it("rejects short passphrases and wrong passphrases", () => {
    const keyring = createHybridKeyring();
    expect(() => sealKeyring(keyring, "short")).toThrow(/8/);
    const sealed = sealKeyring(keyring, "correct-horse");
    expect(() => unsealKeyring(sealed, "wrong-passphrase", keyring)).toThrow();
  });
});

describe("DoD gap fill — rollback restore", () => {
  it("restores plaintext from legacy checkpoint after hybrid migration", () => {
    const keyring = createHybridKeyring();
    const message = "rollback-preserve-me";
    const legacy = sealLegacyRsaDemo(utf8Encode(message), keyring);
    const { envelope } = migrateLegacyBlob({
      legacy,
      keyring,
      targetPhase: "hybrid-dual",
      authorize: true,
      dryRun: false,
      actor: "test",
    });
    const checkpoint = createMigrationCheckpoint({
      phaseBefore: "rsa-legacy",
      phaseAfter: "hybrid-dual",
      legacyBlob: legacy,
      hybridEnvelope: envelope,
      plaintext: message,
    });
    const restored = restoreFromCheckpoint({ checkpoint, keyring });
    expect(restored.matchesCheckpoint).toBe(true);
    expect(restored.plaintext).toBe(message);
    expect(restored.recoveredFrom).toBe("legacy-rsa");
    expect(restored.phase).toBe("rsa-legacy");
  });
});

describe("DoD gap fill — hybrid combiner vectors", () => {
  it("matches fixed HKDF vectors and rejects naive concat", () => {
    const vectors = buildHybridCombinerVectors();
    expect(vectors.length).toBeGreaterThanOrEqual(3);
    for (const v of vectors) {
      expect(verifyHybridCombinerVector(v)).toBe(true);
      expect(naiveConcatDiffers(v)).toBe(true);
    }
  });
});

describe("DoD gap fill — certificate interop harness", () => {
  it("passes classical multi-size, TLS matrix, hybrid PQ binding, OpenSSL", async () => {
    const report = await runCertificateInteropHarness();
    expect(report.summary.fail).toBe(0);
    expect(report.summary.pass).toBeGreaterThan(8);
    expect(
      report.cases.some((c) => c.id === "hybrid-pq-binding-pinned" && c.status === "pass"),
    ).toBe(true);
    expect(report.cases.some((c) => c.id === "openssl-probe" && c.status === "pass")).toBe(
      true,
    );
  }, 60_000);
});

describe("DoD gap fill — OpenSSL provider + hybrid binding", () => {
  it("registers openssl provider and probes classical OpenSSL", async () => {
    const { ensureOpenSslProviderRegistered, probeOpenSsl, listProviders } =
      await import("../../core/providers");
    ensureOpenSslProviderRegistered();
    expect(listProviders().some((p) => p.id === "openssl-provider")).toBe(true);
    const probe = probeOpenSsl();
    expect(probe.classicalOk).toBe(true);
    expect(probe.pqcBackend).toBe("noble-post-quantum");
    expect(probe.pqcBackendLegacyAlias).toBe("noble-fips-algorithms");
    expect(probe.fips1403ModuleValidated).toBe(false);
    expect(probe.oqsDetectionChangesDispatch).toBe(false);
  });

  it("verifies pinned hybrid PQ cert binding and rejects tamper", async () => {
    const {
      createHybridCertificateBinding,
      verifyHybridCertificateBinding,
      tamperHybridBinding,
    } = await import("../../infrastructure/certificates/hybrid-binding");
    const binding = createHybridCertificateBinding("dod-bind.example");
    const pinned = verifyHybridCertificateBinding(binding, {
      requirePinnedPqPublicKeyB64: binding.pqPublicKeyB64,
    });
    expect(pinned.ok).toBe(true);
    expect(pinned.pinnedIdentityOk).toBe(true);
    const bad = verifyHybridCertificateBinding(tamperHybridBinding(binding), {
      requirePinnedPqPublicKeyB64: binding.pqPublicKeyB64,
    });
    expect(bad.ok).toBe(false);
  });
});

describe("DoD gap fill — performance benchmarks", () => {
  it("produces measurable hot-path stats and scales discovery", async () => {
    const report = await runBenchmarks();
    expect(report.results.length).toBeGreaterThanOrEqual(4);
    for (const r of report.results) {
      expect(r.p50Ms).toBeGreaterThan(0);
      expect(r.opsPerSec).toBeGreaterThan(0);
    }
    expect(report.discovery.files).toBe(200);
    expect(report.discovery.deps).toBeGreaterThan(100);
    expect(report.discovery.ms).toBeLessThan(30_000);
  }, 120_000);
});

describe("DoD gap fill — API contract", () => {
  it("contract lists required endpoints and additive compatibility rule", () => {
    const contract = JSON.parse(
      readFileSync(
        path.join(process.cwd(), "integrations/api-contract.json"),
        "utf8",
      ),
    ) as {
      compatibility: string;
      endpoints: Array<{ path: string; method: string }>;
    };
    expect(contract.compatibility).toMatch(/additive/i);
    const paths = new Set(contract.endpoints.map((e) => e.path));
    for (const p of [
      "/api/encrypt",
      "/api/decrypt",
      "/api/discover",
      "/api/migrate",
      "/api/enterprise",
      "/api/status",
    ]) {
      expect(paths.has(p)).toBe(true);
    }
  });
});

describe("DoD gap fill — inventory fidelity", () => {
  it("detects KMS, JWK RSA, and HSM references", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "pqc-inv-"));
    await fs.writeFile(
      path.join(dir, "kms.yaml"),
      "key: arn:aws:kms:us-east-1:123:key/abcd\n",
    );
    await fs.writeFile(
      path.join(dir, "jwk.json"),
      JSON.stringify({ kty: "RSA", alg: "RSA-OAEP-256", n: "x", e: "AQAB" }),
    );
    await fs.writeFile(
      path.join(dir, "hsm.conf"),
      "module = CloudHSM\nCKM_RSA_PKCS = 1\n",
    );
    const report = await discoverCryptoEstate(dir);
    await fs.rm(dir, { recursive: true, force: true });
    const algs = report.dependencies.map((d) => d.algorithm).join("|");
    expect(algs).toMatch(/Cloud KMS/);
    expect(algs).toMatch(/JWK-RSA/);
    expect(algs).toMatch(/HSM/);
  });
});

describe("DoD gap fill — security evidence pack", () => {
  it("verifies claims with zero failures including independent review attestation", async () => {
    const result = await verifySecurityClaims(process.cwd());
    expect(result.summary.fail).toBe(0);
    expect(result.readyForExternalReview).toBe(true);
    expect(result.summary.partial).toBe(0);
    expect(result.checks.find((c) => c.id === "external-audit")?.status).toBe("pass");
  });
});

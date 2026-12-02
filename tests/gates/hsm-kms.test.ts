import { describe, expect, it } from "vitest";
import { mkdtempSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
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
  kmsDescribeKey,
  kmsAssertDescribeHasNoSecrets,
} from "../../core/providers/kms-adapter";
import {
  CLOUD_KMS_TRACK,
  cloudKmsAssertDescribeHasNoSecrets,
  cloudKmsCreateKey,
  cloudKmsDecapsulate,
  cloudKmsDescribeKey,
  cloudKmsEncapsulate,
  cloudKmsTrackStatus,
} from "../../core/providers/cloud-kms-adapter";

describe("gate:hsm-kms (independent product enterprise-key-custody)", () => {
  it("declares software-sealed + cloud-kms adapter product version", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../gates/hsm-kms/GATE.md"),
      "utf8",
    );
    expect(body).toContain("0.1.0-software-sealed");
    expect(body).toContain("cloud-kms");
    expect(body).toContain("Platform product version:** `0.1.0`");
    expect(body).toMatch(/adapter-ready/);
    expect(body).toContain("Release-blocking for platform:** **no");
    expect(body).toMatch(/software fixture/i);
    expect(body).toContain("cloud-kms-mock");
    expect(body).toContain("0.2.0-cloud");
  });

  it("HSM public APIs never export secrets; round-trip via handle", () => {
    process.env.PQC_HSM_STORE_DIR = mkdtempSync(
      path.join(tmpdir(), "gate-hsm-"),
    );
    const handle = hsmProvisionKey("gate");
    expect(hsmAssertNonExportable(handle)).toBe(true);
    const pub = hsmPublicMaterial(handle);
    expect(pub.exportable).toBe(false);
    expect(JSON.stringify(pub)).not.toMatch(/secretKey|BEGIN .*PRIVATE/i);
    const bundle = createHsmProviderBundle(handle);
    expect(bundle.id).toContain("hsm-sealed");
    const { cipherText, sharedSecret } = bundle
      .kem()
      .encapsulate(pub.kemPublicKey);
    const ss = bundle.kem().decapsulate(cipherText, new Uint8Array(32));
    expect(Buffer.from(ss).equals(Buffer.from(sharedSecret))).toBe(true);
    const store = path.join(process.env.PQC_HSM_STORE_DIR, "slots.json");
    expect(statSync(store).isFile()).toBe(true);
  });

  it("KMS describe stays non-exportable; alias round-trip", () => {
    process.env.PQC_KMS_STORE_DIR = mkdtempSync(
      path.join(tmpdir(), "gate-kms-"),
    );
    const alias = `gate-${Date.now()}`;
    const created = kmsCreateKey(alias);
    expect(created.exportable).toBe(false);
    expect(kmsDescribeKey(alias).provider).toBe("local-sealed-kms");
    expect(kmsAssertDescribeHasNoSecrets(alias)).toBe(true);
    const { cipherText, sharedSecret } = kmsEncapsulate(alias);
    expect(
      Buffer.from(kmsDecapsulate(alias, cipherText)).equals(
        Buffer.from(sharedSecret),
      ),
    ).toBe(true);
  });

  it("PKCS#11 probe is structured soft-gate (pass or informational skip)", () => {
    const probe = probePkcs11Module();
    expect(Array.isArray(probe.notes)).toBe(true);
    expect(typeof probe.softhsmDetected).toBe("boolean");
    // Software gate must not require SoftHSM:
    expect(true).toBe(true);
  });

  it("cloud KMS mock track is account-less scaffolding — not a live promotion", async () => {
    process.env.PQC_CLOUD_KMS_PROVIDER = "mock";
    process.env.PQC_KMS_STORE_DIR = mkdtempSync(
      path.join(tmpdir(), "gate-cloud-kms-"),
    );
    const status = await cloudKmsTrackStatus();
    expect(status.liveIntegration).toBe(false);
    expect(status.promotionTarget).toBe("0.2.0-cloud");
    expect(CLOUD_KMS_TRACK.adapterId).toBe("cloud-kms");
    expect(status.backend).toBe("mock");

    const alias = `gate-cloud-${Date.now()}`;
    const created = await cloudKmsCreateKey(alias);
    expect(created.live).toBe(false);
    expect(created.provider).toBe("cloud-kms-mock");
    expect(cloudKmsDescribeKey(alias).provider).toBe("cloud-kms-mock");
    expect(cloudKmsAssertDescribeHasNoSecrets(alias)).toBe(true);
    const { cipherText, sharedSecret } = await cloudKmsEncapsulate(alias);
    expect(
      Buffer.from(await cloudKmsDecapsulate(alias, cipherText)).equals(
        Buffer.from(sharedSecret),
      ),
    ).toBe(true);
  });

  it("GATE documents live AWS/LocalStack soak path for 0.2.0-cloud", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../gates/hsm-kms/GATE.md"),
      "utf8",
    );
    expect(body).toMatch(/aws-kms|LocalStack/i);
    expect(body).toContain("cloud-kms-soak");
    expect(body).toContain("production-custody");
    expect(body).toMatch(/endurance|soak harness/i);
    expect(body).toContain("PQC_CLOUD_KMS_SOAK_ITERATIONS");
  });

  it("does not promote product version to 0.2.0-cloud without soak artifact on disk", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../gates/hsm-kms/GATE.md"),
      "utf8",
    );
    expect(body).toContain(
      "0.1.0-software-sealed+pkcs11-softhsm+cloud-kms",
    );
    expect(body).not.toMatch(
      /\*\*Product version:\*\* `0\.2\.0-cloud`/,
    );
  });
});

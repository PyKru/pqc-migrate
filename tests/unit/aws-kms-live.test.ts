import { describe, expect, it, beforeEach, afterEach } from "vitest";
import { mockClient } from "aws-sdk-client-mock";
import {
  DecryptCommand,
  DescribeKeyCommand,
  EncryptCommand,
  KMSClient,
} from "@aws-sdk/client-kms";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  awsKmsAssertDescribeHasNoSecrets,
  awsKmsCreateKey,
  awsKmsDecapsulate,
  awsKmsDescribeKey,
  awsKmsEncapsulate,
  createAwsKmsClient,
} from "../../core/providers/aws-kms-live";

const kmsMock = mockClient(KMSClient);

describe("aws-kms live adapter (mocked SDK)", () => {
  const prev: Record<string, string | undefined> = {};

  beforeEach(() => {
    kmsMock.reset();
    for (const k of [
      "PQC_CLOUD_KMS_PROVIDER",
      "PQC_CLOUD_KMS_KEY_ID",
      "PQC_CLOUD_KMS_REGION",
      "PQC_CLOUD_KMS_ACCESS_KEY_ID",
      "PQC_CLOUD_KMS_SECRET_ACCESS_KEY",
      "PQC_CLOUD_KMS_STORE_DIR",
      "PQC_CLOUD_KMS_ENDPOINT",
    ]) {
      prev[k] = process.env[k];
    }
    process.env.PQC_CLOUD_KMS_PROVIDER = "aws";
    process.env.PQC_CLOUD_KMS_KEY_ID = "alias/pqc-test";
    process.env.PQC_CLOUD_KMS_REGION = "us-east-1";
    process.env.PQC_CLOUD_KMS_ACCESS_KEY_ID = "AKIATEST";
    process.env.PQC_CLOUD_KMS_SECRET_ACCESS_KEY = "secret";
    process.env.PQC_CLOUD_KMS_STORE_DIR = mkdtempSync(
      path.join(tmpdir(), "aws-kms-unit-"),
    );

    kmsMock.on(DescribeKeyCommand).resolves({
      KeyMetadata: { KeyId: "key-123", KeyState: "Enabled" },
    });
    kmsMock.on(EncryptCommand).callsFake(async (input) => ({
      CiphertextBlob: Buffer.from(`wrapped:${Buffer.from(input.Plaintext!).toString("base64")}`),
    }));
    kmsMock.on(DecryptCommand).callsFake(async (input) => {
      const raw = Buffer.from(input.CiphertextBlob as Uint8Array).toString("utf8");
      const b64 = raw.replace(/^wrapped:/, "");
      return { Plaintext: Buffer.from(b64, "base64") };
    });
  });

  afterEach(() => {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it("wraps ML-KEM secret with KMS and round-trips encapsulate/decapsulate", async () => {
    const client = createAwsKmsClient();
    const created = await awsKmsCreateKey(`u-${Date.now()}`, "ML-KEM-768", client);
    expect(created.live).toBe(true);
    expect(created.provider).toBe("aws-kms");
    expect(created.exportable).toBe(false);

    const described = awsKmsDescribeKey(created.alias);
    expect(described.live).toBe(true);
    expect(JSON.stringify(described)).not.toMatch(/ciphertextB64|secretKey/i);
    expect(awsKmsAssertDescribeHasNoSecrets(created.alias)).toBe(true);

    const { cipherText, sharedSecret } = await awsKmsEncapsulate(created.alias);
    const recovered = await awsKmsDecapsulate(created.alias, cipherText, client);
    expect(Buffer.from(recovered).equals(Buffer.from(sharedSecret))).toBe(true);
  });
});

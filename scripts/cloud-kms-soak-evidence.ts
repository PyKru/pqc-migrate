#!/usr/bin/env tsx
/**
 * Live cloud KMS soak evidence (AWS or LocalStack).
 * Requires PQC_CLOUD_KMS_KEY_ID + credentials (or LocalStack endpoint).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import {
  CLOUD_KMS_TRACK,
  cloudKmsAssertDescribeHasNoSecrets,
  cloudKmsCreateKey,
  cloudKmsDecapsulate,
  cloudKmsDescribeKey,
  cloudKmsEncapsulate,
  cloudKmsTrackStatus,
  resolveCloudKmsBackend,
} from "../core/providers/cloud-kms-adapter";
import { awsKmsConfigFromEnv, awsKmsProbe, createAwsKmsClient } from "../core/providers/aws-kms-live";
import { CreateKeyCommand } from "@aws-sdk/client-kms";

async function ensureKeyId(): Promise<string> {
  const cfg = awsKmsConfigFromEnv();
  if (cfg.keyId) return cfg.keyId;
  if (!cfg.endpoint) {
    throw new Error(
      "Set PQC_CLOUD_KMS_KEY_ID (CMK id/arn/alias) or PQC_CLOUD_KMS_ENDPOINT for LocalStack auto-create",
    );
  }
  // LocalStack convenience: create a CMK when none provided.
  const client = createAwsKmsClient();
  const created = await client.send(
    new CreateKeyCommand({
      Description: "pqc-migrate soak CMK",
      KeyUsage: "ENCRYPT_DECRYPT",
    }),
  );
  const id = created.KeyMetadata?.KeyId;
  if (!id) throw new Error("LocalStack CreateKey returned no KeyId");
  process.env.PQC_CLOUD_KMS_KEY_ID = id;
  return id;
}

async function main() {
  process.env.PQC_CLOUD_KMS_PROVIDER = "aws";
  process.env.PQC_CLOUD_KMS_STORE_DIR = mkdtempSync(
    path.join(tmpdir(), "pqc-cloud-kms-soak-"),
  );

  // LocalStack defaults when endpoint set without keys
  if (process.env.PQC_CLOUD_KMS_ENDPOINT) {
    process.env.PQC_CLOUD_KMS_ACCESS_KEY_ID ||= "test";
    process.env.PQC_CLOUD_KMS_SECRET_ACCESS_KEY ||= "test";
    process.env.PQC_CLOUD_KMS_REGION ||= "us-east-1";
  }

  const keyId = await ensureKeyId();
  const probe = await awsKmsProbe();
  if (!probe.ok) {
    console.error(JSON.stringify({ ok: false, probe, keyId }, null, 2));
    process.exit(2);
  }

  const alias = `soak-${Date.now()}`;
  const created = await cloudKmsCreateKey(alias);
  const described = cloudKmsDescribeKey(alias);
  cloudKmsAssertDescribeHasNoSecrets(alias);
  const { cipherText, sharedSecret } = await cloudKmsEncapsulate(alias);
  const roundTrip = await cloudKmsDecapsulate(alias, cipherText);
  const ok = Buffer.from(roundTrip).equals(Buffer.from(sharedSecret));

  const evidence = {
    productVersion: "0.1.0",
    custodyTrack: CLOUD_KMS_TRACK,
    generatedAt: new Date().toISOString(),
    live: true,
    backend: resolveCloudKmsBackend(),
    endpoint: process.env.PQC_CLOUD_KMS_ENDPOINT || null,
    localStack: Boolean(process.env.PQC_CLOUD_KMS_ENDPOINT),
    keyId,
    probe,
    alias,
    created: {
      kemId: created.kemId,
      exportable: created.exportable,
      provider: created.provider,
      live: created.live,
    },
    describeProvider: described.provider,
    describeLive: described.live,
    secretsInDescribe: false,
    roundTripOk: ok,
    trackStatus: await cloudKmsTrackStatus(),
    honesty: process.env.PQC_CLOUD_KMS_ENDPOINT
      ? "Live soak against LocalStack KMS API — proves adapter wiring. Attach a real AWS account soak for customer production cutover."
      : "Live soak against AWS KMS — still not a FIPS whole-product claim.",
  };

  const outDir = path.join(__dirname, "../docs/evidence");
  mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, "cloud-kms-soak-latest.json");
  writeFileSync(out, JSON.stringify(evidence, null, 2));
  console.log(
    JSON.stringify(
      { ...evidence, evidence: "docs/evidence/cloud-kms-soak-latest.json" },
      null,
      2,
    ),
  );
  if (!ok) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

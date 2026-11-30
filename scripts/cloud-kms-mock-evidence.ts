#!/usr/bin/env tsx
/**
 * Account-less cloud KMS mock evidence pack (required for 0.2.0-cloud).
 * Forces mock backend — does not call live AWS/GCP/Azure APIs.
 */
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CLOUD_KMS_TRACK,
  cloudKmsAssertDescribeHasNoSecrets,
  cloudKmsCreateKey,
  cloudKmsDecapsulate,
  cloudKmsDescribeKey,
  cloudKmsEncapsulate,
  cloudKmsTrackStatus,
} from "../core/providers/cloud-kms-adapter";

async function main() {
  process.env.PQC_CLOUD_KMS_PROVIDER = "mock";
  process.env.PQC_KMS_STORE_DIR = mkdtempSync(
    path.join(tmpdir(), "pqc-cloud-kms-mock-"),
  );
  const alias = `pilot-${Date.now()}`;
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
    live: false,
    alias,
    created: {
      kemId: created.kemId,
      exportable: created.exportable,
      provider: created.provider,
      region: created.region,
      live: created.live,
    },
    describeProvider: described.provider,
    describeLive: described.live,
    secretsInDescribe: false,
    roundTripOk: ok,
    trackStatus: await cloudKmsTrackStatus(),
    honesty:
      "Account-less mock only. Pair with docs/evidence/cloud-kms-soak-latest.json (AWS or LocalStack) before promoting gates/hsm-kms to 0.2.0-cloud.",
  };

  const outDir = path.join(__dirname, "../docs/evidence");
  mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, "cloud-kms-mock-latest.json");
  writeFileSync(out, JSON.stringify(evidence, null, 2));
  console.log(
    JSON.stringify(
      { ...evidence, evidence: "docs/evidence/cloud-kms-mock-latest.json" },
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

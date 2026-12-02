#!/usr/bin/env tsx
/**
 * Live cloud KMS soak / endurance evidence (AWS or LocalStack).
 * Requires PQC_CLOUD_KMS_KEY_ID + credentials (or LocalStack endpoint).
 *
 * Endurance: set PQC_CLOUD_KMS_SOAK_ITERATIONS (default 5). Fixture-mock is
 * refused here — use unit tests / `cloud-kms:mock-evidence` for simulated paths.
 * SoftHSM remains a software fixture and is not exercised by this script.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { awsKmsConfigFromEnv, awsKmsProbe, createAwsKmsClient } from "../core/providers/aws-kms-live";
import {
  isSoakPromotionCandidate,
  runCloudKmsSoakHarness,
} from "../core/providers/cloud-kms-soak-harness";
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

  const report = await runCloudKmsSoakHarness({
    aliasPrefix: "soak",
  });

  if (report.mode !== "live" || report.live !== true) {
    console.error(
      JSON.stringify(
        {
          ok: false,
          error:
            "cloud-kms:soak-evidence refused non-live / fixture-mock result — configure AWS or LocalStack",
          reportMode: report.mode,
          live: report.live,
        },
        null,
        2,
      ),
    );
    process.exit(3);
  }

  const evidence = {
    ...report,
    keyId,
    probe,
    /** Backward-compatible single-shot summary fields for custody-status / GATE. */
    generatedAt: report.finishedAt,
    endurance: {
      schemaVersion: report.schemaVersion,
      iterationsRequested: report.iterationsRequested,
      iterationsPassed: report.iterationsPassed,
      iterationsFailed: report.iterationsFailed,
      latencyMs: report.latencyMs,
    },
    gatePromotionCandidate: isSoakPromotionCandidate(report),
    note:
      "Commit this artifact only from a live AWS/LocalStack run. Promote GATE 0.2.0-cloud in the same change when gatePromotionCandidate is true. SoftHSM ≠ hardware.",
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
  if (!report.roundTripOk || report.iterationsFailed > 0) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

#!/usr/bin/env tsx
/**
 * Account-less soak-endurance *fixture* self-check (not live evidence).
 * Writes nothing under docs/evidence/ — use for local/CI harness regression only.
 */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  isSoakPromotionCandidate,
  runCloudKmsSoakHarness,
} from "../core/providers/cloud-kms-soak-harness";

async function main() {
  process.env.PQC_KMS_STORE_DIR = mkdtempSync(
    path.join(tmpdir(), "pqc-cloud-kms-soak-fixture-"),
  );

  const iterations = Number.parseInt(
    process.env.PQC_CLOUD_KMS_SOAK_ITERATIONS || "5",
    10,
  );

  const report = await runCloudKmsSoakHarness({
    fixtureMock: true,
    iterations: Number.isFinite(iterations) && iterations >= 1 ? iterations : 5,
    aliasPrefix: "fixture-soak",
  });

  const out = {
    ok: report.roundTripOk && report.iterationsFailed === 0,
    live: report.live,
    mode: report.mode,
    promotionEligible: report.promotionEligible,
    gatePromotionCandidate: isSoakPromotionCandidate(report),
    iterationsPassed: report.iterationsPassed,
    iterationsRequested: report.iterationsRequested,
    latencyMs: report.latencyMs,
    honesty: report.honesty,
  };

  console.log(JSON.stringify(out, null, 2));

  if (report.live || report.promotionEligible || isSoakPromotionCandidate(report)) {
    console.error("Fixture harness must never be live or promotion-eligible");
    process.exit(4);
  }
  if (!out.ok) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

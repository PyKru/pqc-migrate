#!/usr/bin/env tsx
import path from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
import { assessEnterpriseEstate } from "../migration/estate/assess-enterprise";

async function main() {
  const estate =
    process.argv[2] ||
    path.join(__dirname, "../examples/enterprise-estate");
  const result = await assessEnterpriseEstate(estate);
  const outDir = path.join(__dirname, "../docs/evidence");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(
    path.join(outDir, "enterprise-estate-latest.json"),
    JSON.stringify(
      {
        productVersion: result.productVersion,
        coherent: result.coherent,
        coverage: result.coverage,
        discoveryTotal: result.discoveryTotal,
        organizationScore: result.organizationScore,
        maturityLevel: result.maturityLevel,
        encryptedEnvelopeCandidates: result.encryptedEnvelopeCandidates,
        certificateCount: result.certificateCount,
        sequencingWaves: result.sequencingWaves,
        executiveSummary: result.executiveSummary,
        failures: result.failures,
        assessedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );
  // Keep stdout focused on summary (full foundation report is large)
  console.log(
    JSON.stringify(
      {
        productVersion: result.productVersion,
        coherent: result.coherent,
        failures: result.failures,
        coverage: result.coverage,
        discoveryTotal: result.discoveryTotal,
        organizationScore: result.organizationScore,
        maturityLevel: result.maturityLevel,
        encryptedEnvelopeCandidates: result.encryptedEnvelopeCandidates,
        certificateCount: result.certificateCount,
        sequencingWaves: result.sequencingWaves,
        executiveSummary: result.executiveSummary,
        evidence: "docs/evidence/enterprise-estate-latest.json",
      },
      null,
      2,
    ),
  );
  if (!result.coherent) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

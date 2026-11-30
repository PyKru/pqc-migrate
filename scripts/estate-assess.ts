#!/usr/bin/env tsx
import path from "node:path";
import { writeFileSync, mkdirSync } from "node:fs";
import { assessEnterpriseEstate } from "../migration/estate/assess-enterprise";

function argValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

async function main() {
  const args = process.argv.slice(2);
  const postureRaw = argValue(args, "--posture");
  const positional = args.filter(
    (a, i) => !a.startsWith("--") && args[i - 1] !== "--posture",
  );
  const estate =
    positional[0] || path.join(__dirname, "../examples/enterprise-estate");
  if (
    postureRaw &&
    postureRaw !== "baseline" &&
    postureRaw !== "elevated" &&
    postureRaw !== "emergency"
  ) {
    console.error(
      `Invalid --posture "${postureRaw}". Expected baseline | elevated | emergency.`,
    );
    process.exit(1);
  }
  const riskPosture =
    postureRaw === "elevated" || postureRaw === "emergency"
      ? postureRaw
      : "baseline";
  const result = await assessEnterpriseEstate(estate, { riskPosture });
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
        riskPosture: result.riskPosture,
        postureBanner: result.postureBanner,
        rsaUrgency: result.rsaUrgency,
        purePqEndState: result.purePqEndState,
        classicalDependencyCount: result.classicalDependencyCount,
        historicalPlaybookTitle: result.historicalPlaybookTitle,
        custodyHardwareBacked: result.custodyHardwareBacked,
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
        riskPosture: result.riskPosture,
        postureBanner: result.postureBanner,
        rsaUrgencyTitle: result.rsaUrgency.title,
        rsaUrgencyInventory: result.rsaUrgency.inventory,
        purePqEndState: result.purePqEndState,
        classicalDependencyCount: result.classicalDependencyCount,
        historicalPlaybookTitle: result.historicalPlaybookTitle,
        custodyHardwareBacked: result.custodyHardwareBacked,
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

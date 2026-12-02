#!/usr/bin/env tsx
/**
 * Emit / verify LIMITATIONS depth scope evidence.
 * Does not fabricate live soak or CAVP results.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  assertLimitationsDepthScopeHonest,
  buildLimitationsDepthScopeEvidence,
  LIMITATIONS_DEPTH_EVIDENCE_PATH,
} from "../core/limitations/depth-scope";

async function main() {
  assertLimitationsDepthScopeHonest();
  const evidence = buildLimitationsDepthScopeEvidence();
  const outPath = path.join(process.cwd(), LIMITATIONS_DEPTH_EVIDENCE_PATH);
  await fs.mkdir(path.dirname(outPath), { recursive: true });
  await fs.writeFile(outPath, `${JSON.stringify(evidence, null, 2)}\n`);

  const packStatus = path.join(
    process.cwd(),
    "docs/limitations-depth/scope-status.json",
  );
  await fs.writeFile(
    packStatus,
    `${JSON.stringify(
      {
        engineeringSlice: evidence.engineeringSlice,
        scopeStatus: evidence.scopeStatus,
        measurementDefault: evidence.measurementDefault,
        evidenceClassDefault: evidence.evidenceClassDefault,
        selfCheck: evidence.selfCheck,
        residualIds: evidence.residuals.map((r) => r.residualId),
        workerIds: [...evidence.workerIds],
        liveSoakArtifactPresent: evidence.liveSoakArtifactPresent,
        cavpPacksPresent: evidence.cavpPacksPresent,
        orgSoakEvidencePresent: evidence.orgSoakEvidencePresent,
        gateCloudPromoted: evidence.gateCloudPromoted,
        gateRuntimePromotedTo1: evidence.gateRuntimePromotedTo1,
        parentPartialsRetained: [...evidence.parentPartialsRetained],
        evidenceDigest: evidence.evidenceDigest,
        evidencePath: LIMITATIONS_DEPTH_EVIDENCE_PATH,
      },
      null,
      2,
    )}\n`,
  );

  console.log(JSON.stringify(evidence, null, 2));
  console.error(`Wrote ${outPath}`);
  console.error(
    `liveSoakArtifactPresent=${evidence.liveSoakArtifactPresent} cavpPacksPresent=${evidence.cavpPacksPresent} orgSoakEvidencePresent=${evidence.orgSoakEvidencePresent}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

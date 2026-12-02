/**
 * BENCH-02-HOLDOUT remediation check harness.
 * Re-verifies legacy holdout hashes and refreshes evidence lock.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertBench02HoldoutEvidenceConsistent,
  writeBench02HoldoutRemediationArtifacts,
} from "../../../bench/bench-02-holdout-remediation";

const REPO = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);

function main(): void {
  const { evidenceDigest, legacyIntegrity } =
    writeBench02HoldoutRemediationArtifacts(REPO);
  const onDisk = assertBench02HoldoutEvidenceConsistent(REPO);

  const failed = legacyIntegrity.filter((r) => !r.match);
  if (failed.length > 0) {
    console.error("Legacy holdout integrity failures:", failed);
    process.exit(1);
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        remediationStatus: onDisk.remediationStatus,
        scientificValidation: onDisk.scientificValidation,
        holdout: onDisk.holdout,
        selfCheck: onDisk.selfCheck,
        upgradeEligible: onDisk.checklistSummary.upgradeEligible,
        evidenceDigest,
        legacyIntegrityMatches: legacyIntegrity.length,
      },
      null,
      2,
    ),
  );
}

main();

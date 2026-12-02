/**
 * BENCH-04 CBOM interoperability workload harness.
 * Benchmark-only; does not modify product CBOM modules.
 * Distinct from `npm run cbom:schema-validate` (ADV-DISC-008).
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertBench04Authorization,
  runBench04Workloads,
  writeBench04Results,
} from "../../../bench/bench-04-workloads";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function main(): void {
  assertBench04Authorization(REPO);
  const { results, metrics } = runBench04Workloads(REPO);
  const { evidenceDigest } = writeBench04Results(REPO, results, metrics);
  const failed = results.filter((r) => {
    const expectAccept =
      r.expectedOutcome === "accept" ||
      r.expectedOutcome === "accept-with-unknown-fields";
    return expectAccept
      ? !(r.structuralValidationOk && r.ingestOk)
      : r.structuralValidationOk || r.ingestOk;
  });
  console.log(
    JSON.stringify(
      {
        track: "BENCH-04",
        fixtures: results.length,
        schemaConformanceRate: metrics.schemaConformanceRate,
        importExportSuccessRate: metrics.importExportSuccessRate,
        meanSemanticPreservationScore: metrics.meanSemanticPreservationScore,
        independentToolingCompatibility: metrics.independentToolingCompatibility,
        expectationMismatches: failed.map((f) => f.fixtureId),
        evidenceDigest,
      },
      null,
      2,
    ),
  );
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main();

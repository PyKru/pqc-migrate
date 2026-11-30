#!/usr/bin/env tsx
/**
 * Independent evidence verifier — separate process from the test runner.
 *
 *   npx tsx scripts/independent-evidence-verify.ts --dir <artifactsDir> [--out <outDir>]
 *
 * Produces evidence-integrity-verification-report.json/.md only from this entrypoint.
 */
import path from "node:path";
import { runIndependentEvidenceVerification } from "../core/interop/external";

async function main() {
  const args = process.argv.slice(2);
  const dirIdx = args.indexOf("--dir");
  const outIdx = args.indexOf("--out");
  const artifactsDir =
    dirIdx !== -1
      ? args[dirIdx + 1]
      : path.join(process.cwd(), "docs/evidence/external/artifacts/latest");
  const outDir = outIdx !== -1 ? args[outIdx + 1] : undefined;

  const cleanEnvironment = args.includes("--clean-env");
  const result = await runIndependentEvidenceVerification({
    repoRoot: process.cwd(),
    artifactsDir: path.resolve(artifactsDir!),
    outDir: outDir ? path.resolve(outDir) : undefined,
    invocation: cleanEnvironment
      ? `clean-environment independent-evidence-verify.ts pid=${process.pid}`
      : `independent-evidence-verify.ts pid=${process.pid}`,
    reexecute: !args.includes("--no-reexecute"),
    cleanEnvironment,
    tamperFixtures: !args.includes("--no-tamper-fixtures"),
  });

  console.log(
    JSON.stringify(
      {
        ok: result.ok,
        reportPath: result.reportPath,
        reportMarkdownPath: result.reportMarkdownPath,
        verificationId: result.report.verificationId,
        verifier: result.report.verifier,
        checkFailCount: result.report.checks.filter((c) => c.status === "fail")
          .length,
      },
      null,
      2,
    ),
  );
  process.exit(result.ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

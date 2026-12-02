#!/usr/bin/env tsx
/**
 * Reproducible operational PQC migration readiness demonstration.
 *
 *   npm run demo:migration-readiness
 *   npm run demo:migration-readiness -- --estate examples/migration-demo-app
 */
import path from "node:path";
import { runMigrationReadinessDemo } from "../migration/readiness";

async function main() {
  const args = process.argv.slice(2);
  const estateIdx = args.indexOf("--estate");
  const outIdx = args.indexOf("--out");
  const estatePath =
    estateIdx !== -1
      ? args[estateIdx + 1]
      : path.join(process.cwd(), "examples/migration-demo-app");
  const outDir =
    outIdx !== -1
      ? args[outIdx + 1]
      : path.join(process.cwd(), "docs/evidence/migration-readiness");

  const { report, reportPath, reportMarkdownPath } =
    await runMigrationReadinessDemo({
      repoRoot: process.cwd(),
      estatePath: path.resolve(estatePath!),
      outDir: path.resolve(outDir!),
    });

  console.log(
    JSON.stringify(
      {
        ok: report.ok,
        demoId: report.demoId,
        summary: report.summary,
        areas: Object.fromEntries(
          Object.entries(report.areas).map(([k, v]) => [k, v.status]),
        ),
        assuranceBinding: report.assuranceBinding
          ? {
              storePath: report.assuranceBinding.storePath,
              operationId: report.assuranceBinding.operationId,
              runId: report.assuranceBinding.runId,
              evidenceContentSha256:
                report.assuranceBinding.evidenceContentSha256,
              policyFingerprint: report.assuranceBinding.policyFingerprint,
              verifyOutcome: report.assuranceBinding.verifyOutcome,
              limitations: report.assuranceBinding.limitations,
            }
          : null,
        reportPath,
        reportMarkdownPath,
      },
      null,
      2,
    ),
  );
  process.exit(report.ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

#!/usr/bin/env tsx
import path from "node:path";
import { buildConsolidatedAssuranceSummary } from "../core/interop/external/assurance-summary";

async function main() {
  const args = process.argv.slice(2);
  const dirIdx = args.indexOf("--dir");
  const outIdx = args.indexOf("--out");
  const artifactsDir =
    dirIdx !== -1
      ? args[dirIdx + 1]
      : path.join(process.cwd(), "docs/evidence/external/artifacts/latest");
  const outDir = outIdx !== -1 ? args[outIdx + 1] : artifactsDir;

  const built = buildConsolidatedAssuranceSummary({
    repoRoot: process.cwd(),
    artifactsDir: path.resolve(artifactsDir!),
    outDir: path.resolve(outDir!),
  });

  console.log(
    JSON.stringify(
      {
        ok: built.summary.ok,
        summaryPath: built.summaryPath,
        summaryMarkdownPath: built.summaryMarkdownPath,
        summaryId: built.summary.summaryId,
        criteria: built.summary.criteria.map((c) => ({
          id: c.id,
          status: c.status,
        })),
      },
      null,
      2,
    ),
  );
  process.exit(built.summary.ok ? 0 : 1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

#!/usr/bin/env tsx
/**
 * Run external interoperability program and optionally verify evidence.
 *
 *   npm run interop:external
 *   npm run interop:external -- --verify docs/evidence/external/runs/<id>/manifest.json
 */
import path from "node:path";
import {
  runExternalInteropProgram,
  verifyExternalInteropEvidence,
} from "../core/interop/external";

async function main() {
  const args = process.argv.slice(2);
  const verifyIdx = args.indexOf("--verify");
  if (verifyIdx !== -1) {
    const target =
      args[verifyIdx + 1] ??
      path.join(
        process.cwd(),
        "docs/evidence/external/runs/latest-manifest.json",
      );
    const result = verifyExternalInteropEvidence(path.resolve(target));
    console.log(JSON.stringify(result, null, 2));
    process.exit(result.ok ? 0 : 1);
  }

  const outIdx = args.indexOf("--out");
  const outDir = outIdx !== -1 ? args[outIdx + 1] : undefined;
  const built = await runExternalInteropProgram({
    repoRoot: process.cwd(),
    outDir,
  });
  console.log(
    JSON.stringify(
      {
        outDir: built.outDir,
        manifestPath: built.manifestPath,
        reportMarkdownPath: built.reportMarkdownPath,
        summary: built.manifest.summary,
        opensslOqs: built.manifest.opensslOqs,
        packageVersion: built.manifest.packageVersion,
        commitSha: built.manifest.commitSha,
      },
      null,
      2,
    ),
  );

  const verify = verifyExternalInteropEvidence(built.manifestPath);
  if (!verify.ok) {
    console.error("Evidence verification failed", verify);
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

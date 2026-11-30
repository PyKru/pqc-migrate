#!/usr/bin/env tsx
/**
 * One-command design-partner evidence package.
 * Usage: npm run evidence:package -- --path ./examples/sample-estate --out ./docs/evidence/partner-latest
 */
import { buildEvidencePackage } from "../core/evidence/package";

async function main() {
  const args = process.argv.slice(2);
  const pathIdx = args.indexOf("--path");
  const outIdx = args.indexOf("--out");
  const postureIdx = args.indexOf("--posture");
  const estatePath =
    (pathIdx >= 0 ? args[pathIdx + 1] : undefined) ||
    "./examples/sample-estate";
  const outDir =
    (outIdx >= 0 ? args[outIdx + 1] : undefined) ||
    "./docs/evidence/partner-latest";
  const posture = postureIdx >= 0 ? args[postureIdx + 1] : undefined;

  const result = await buildEvidencePackage({
    estatePath,
    outDir,
    posture,
  });
  console.log(
    JSON.stringify(
      {
        ok: true,
        outDir: result.outDir,
        bundleSha256: result.manifest.integrity.bundleSha256,
        packageVersion: result.manifest.packageVersion,
        gitCommit: result.manifest.gitCommit,
        files: result.manifest.files.length,
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

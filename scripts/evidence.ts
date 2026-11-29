#!/usr/bin/env tsx
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { verifySecurityClaims } from "../core/security-assessment/verify-claims";
import { runCertificateInteropHarness } from "../infrastructure/certificates/interop";
import { runBenchmarks } from "../benchmarks/run";

async function main() {
  const root = process.cwd();
  const outDir = path.join(root, "docs", "evidence");
  mkdirSync(outDir, { recursive: true });

  const [claims, interop, bench] = await Promise.all([
    verifySecurityClaims(root),
    runCertificateInteropHarness(),
    runBenchmarks(),
  ]);

  writeFileSync(
    path.join(outDir, "claims-latest.json"),
    JSON.stringify(claims, null, 2),
  );
  writeFileSync(
    path.join(outDir, "cert-interop-latest.json"),
    JSON.stringify(interop, null, 2),
  );
  writeFileSync(
    path.join(outDir, "performance-latest.json"),
    JSON.stringify(bench, null, 2),
  );

  const payload = {
    createdAt: new Date().toISOString(),
    claims: claims.summary,
    readyForExternalReview: claims.readyForExternalReview,
    interop: interop.summary,
    performance: {
      results: bench.results.length,
      discoveryMs: bench.discovery.ms,
    },
  };
  console.log(JSON.stringify(payload, null, 2));

  if (claims.summary.fail > 0 || interop.summary.fail > 0) {
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

#!/usr/bin/env npx tsx
/**
 * Ops diagnostic: print maturity-exit honesty claim verifier report.
 * Does not seal Exits 5–6 Met. Exit non-zero if any check fails.
 */
import { verifyMaturityExitClaims } from "../core/security-assessment/maturity-exit-claims";

async function main(): Promise<void> {
  const report = await verifyMaturityExitClaims(process.cwd());
  const lines = [
    `mission=${report.mission}`,
    `claimsExit5Met=${String(report.claimsExit5Met)}`,
    `claimsExit6Met=${String(report.claimsExit6Met)}`,
    `claimsAllSixExitsMet=${String(report.claimsAllSixExitsMet)}`,
    `summary pass=${report.summary.pass} fail=${report.summary.fail} partial=${report.summary.partial}`,
    "",
    ...report.checks.map(
      (c) =>
        `[${c.status.toUpperCase()}] exit=${String(c.exit)} ${c.id} — ${c.claim} (${c.evidence})`,
    ),
  ];
  console.log(lines.join("\n"));
  if (report.summary.fail > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

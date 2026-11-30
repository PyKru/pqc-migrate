#!/usr/bin/env tsx
/**
 * Deliberately misleading research disclosure scenario (SYNTHETIC).
 * Proves the system does not emit a blanket organizational vulnerability alert.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import {
  createLocalFixtureAdapter,
  ingestResearchSources,
  normalizeDocuments,
  runIntelligencePipeline,
  summarizeImpact,
} from "../intelligence";
import type { CryptographicAsset } from "../discovery/types";

const ROOT = path.resolve(import.meta.dirname, "..");
const SCENARIO = path.join(ROOT, "examples/intelligence-lab/adversarial-misleading");
const OUT = path.join(ROOT, "docs/evidence/intelligence");

async function main(): Promise<void> {
  await fs.mkdir(OUT, { recursive: true });
  const estate = JSON.parse(
    await fs.readFile(path.join(SCENARIO, "inventory/misleading-disclosure-estate.json"), "utf8")
  ) as { assets: CryptographicAsset[]; scenario: string };

  const adapter = createLocalFixtureAdapter({
    repoRoot: ROOT,
    localRootsOverride: ["examples/intelligence-lab/adversarial-misleading/research"],
  });

  const ingested = await ingestResearchSources({ adapters: [adapter] });
  const normalized = normalizeDocuments(ingested.documents);
  const run = await runIntelligencePipeline({
    adapters: [adapter],
    assets: estate.assets,
    runId: "adversarial-misleading-disclosure",
    startedAt: "2026-06-02T00:00:00.000Z",
    finishedAt: "2026-06-02T00:00:01.000Z",
    assessedAt: "2026-06-02T00:00:00.000Z",
    synthetic: true,
  });
  const impact = summarizeImpact(run);

  const report = [
    "# Adversarial misleading disclosure — evidence report",
    "",
    "> **SYNTHETIC.** Not a real cryptanalytic result or vulnerability.",
    "",
    "## Scenario",
    estate.scenario,
    "",
    "## Inputs",
    `- Research docs ingested: ${ingested.documents.length}`,
    `- News/secondary docs skipped at claim extraction: ${normalized.skipped.length}`,
    `- Extracted findings: ${normalized.findings.length}`,
    `- Inventory assets: ${estate.assets.length}`,
    "",
    "## Extracted findings (must exclude sensational news)",
    ...normalized.findings.map(
      (f) =>
        `- \`${f.id}\` — ${f.findingType}; asymptotic=${f.attackModel.asymptotic}; demonstrated=${f.attackModel.demonstrated}; status=${f.status}`
    ),
    "",
    "## Skipped documents",
    ...normalized.skipped.map((s) => `- ${s.documentId}: ${s.reason}`),
    "",
    "## Exposure tally (organizational)",
    "```json",
    JSON.stringify(impact, null, 2),
    "```",
    "",
    "## Per-asset exposure states",
    ...run.exposures.map(
      (e) =>
        `- \`${e.assetId}\` → **${e.state}** (confidence=${e.confidence.level}) — ${e.applicabilityNotes[0] ?? e.supportingEvidence[0] ?? e.missingEvidence[0] ?? ""}`
    ),
    "",
    "## Verdict",
    impact.confirmed === 0
      ? "**PASS:** No `CONFIRMED_AFFECTED` exposures. No blanket organizational vulnerability alert."
      : "**FAIL:** Confirmed exposures were emitted.",
    "",
    "Parameter sets outside the primary paper scope must be `NOT_AFFECTED_BY_THIS_FINDING`.",
    "Unused dependency capability and comment matches must not confirm exposure.",
    "Theoretical asymptotic research requires expert review / potential — never auto-confirmed.",
  ].join("\n");

  await fs.writeFile(
    path.join(OUT, "adversarial-misleading-disclosure.json"),
    JSON.stringify(
      {
        synthetic: true,
        scenario: estate.scenario,
        impact,
        skipped: normalized.skipped,
        findings: run.findings,
        matches: run.matches,
        exposures: run.exposures,
        recommendations: run.recommendations,
        limitations: run.limitations,
      },
      null,
      2
    )
  );
  await fs.writeFile(path.join(OUT, "adversarial-misleading-disclosure.md"), report);

  console.log(report);
  if (impact.confirmed !== 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

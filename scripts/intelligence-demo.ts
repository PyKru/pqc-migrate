#!/usr/bin/env tsx
/**
 * Deterministic SYNTHETIC cryptographic intelligence demonstration.
 * All research findings are fictional. Do not treat as real vulnerabilities.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import {
  createLocalFixtureAdapter,
  runIntelligencePipeline,
  runReassessment,
  summarizeImpact,
  type CryptographicFinding,
  type ExposureAssessment,
  type MigrationRecommendation,
} from "../intelligence";
import type { CryptographicAsset } from "../discovery/types";

const ROOT = path.resolve(import.meta.dirname, "..");
const LAB = path.join(ROOT, "examples/intelligence-lab");
const OUT = path.join(ROOT, "docs/evidence/intelligence");

async function loadAssets(): Promise<CryptographicAsset[]> {
  const raw = JSON.parse(
    await fs.readFile(path.join(LAB, "inventory/acme-crypto-estate.json"), "utf8")
  ) as { assets: CryptographicAsset[] };
  return raw.assets;
}

function executiveSummary(
  label: string,
  findings: CryptographicFinding[],
  exposures: ExposureAssessment[],
  recommendations: MigrationRecommendation[],
  transitions?: Array<{ fromState: string; toState: string; reason: string; assetId: string; findingId: string }>
): string {
  const lines: string[] = [];
  lines.push(`# ${label}`);
  lines.push("");
  lines.push("> **SYNTHETIC DEMONSTRATION** — findings and the Acme Crypto Estate inventory are fictional.");
  lines.push("");
  lines.push("## What was disclosed?");
  for (const f of findings.filter((x) => x.status !== "SUPERSEDED" && x.status !== "RETRACTED")) {
    lines.push(`- **${f.title}** (${f.findingType}, status=${f.status}, confidence=${f.confidence.level})`);
  }
  lines.push("");
  lines.push("## Organizational impact (this finding set only)");
  const tally = (s: string) => exposures.filter((e) => e.state === s).length;
  lines.push(`- Confirmed affected: ${tally("CONFIRMED_AFFECTED")}`);
  lines.push(`- Potentially affected: ${tally("POTENTIALLY_AFFECTED")}`);
  lines.push(`- Not affected by matched findings: ${tally("NOT_AFFECTED_BY_THIS_FINDING")}`);
  lines.push(`- Unknown: ${tally("UNKNOWN")}`);
  lines.push(`- Requires expert review: ${tally("REQUIRES_EXPERT_REVIEW")}`);
  lines.push("");
  lines.push("## Top open recommendations");
  for (const r of recommendations.filter((x) => x.status === "open").slice(0, 8)) {
    lines.push(`- [${r.priority}] ${r.action} → asset \`${r.assetId}\` — ${r.rationale.slice(0, 160)}…`);
  }
  if (transitions?.length) {
    lines.push("");
    lines.push("## Reassessment transitions");
    for (const t of transitions) {
      lines.push(`- ${t.assetId} / ${t.findingId}: ${t.fromState} → ${t.toState} (${t.reason})`);
    }
  }
  lines.push("");
  lines.push("## Trust boundaries");
  lines.push("- News/commentary was skipped and cannot confirm vulnerabilities.");
  lines.push("- Confidence ≠ priority; theoretical MLWE claims require expert review.");
  lines.push("- Parameter-set mismatches yield NOT_AFFECTED_BY_THIS_FINDING for that finding.");
  lines.push("- No automatic migration was performed.");
  return lines.join("\n");
}

async function main(): Promise<void> {
  await fs.mkdir(OUT, { recursive: true });
  const assets = await loadAssets();

  const wave1Dir = path.join(LAB, "research-wave1");
  await fs.rm(wave1Dir, { recursive: true, force: true });
  await fs.mkdir(wave1Dir, { recursive: true });
  for (const name of [
    "synth-mlwe-theoretical-v1.json",
    "synth-libpqclite-impl-vuln.json",
    "synth-rsa-deprecation.json",
    "synth-secondary-news.json",
  ]) {
    await fs.copyFile(
      path.join(LAB, "research", name),
      path.join(wave1Dir, name)
    );
  }

  const adapterWave1 = createLocalFixtureAdapter({
    repoRoot: ROOT,
    localRootsOverride: ["examples/intelligence-lab/research-wave1"],
  });
  const run1 = await runIntelligencePipeline({
    adapters: [adapterWave1],
    assets,
    runId: "intel-demo-wave1",
    startedAt: "2026-03-15T12:00:00.000Z",
    finishedAt: "2026-03-15T12:00:01.000Z",
    assessedAt: "2026-03-15T12:00:00.000Z",
    synthetic: true,
  });

  const wave2Dir = path.join(LAB, "research-wave2");
  await fs.rm(wave2Dir, { recursive: true, force: true });
  await fs.mkdir(wave2Dir, { recursive: true });
  for (const name of [
    "synth-mlwe-theoretical-v1.json",
    "synth-libpqclite-impl-vuln.json",
    "synth-rsa-deprecation.json",
    "synth-mlwe-correction-v2.json",
    "synth-libpqclite-retraction.json",
  ]) {
    await fs.copyFile(
      path.join(LAB, "research", name),
      path.join(wave2Dir, name)
    );
  }

  const adapterWave2 = createLocalFixtureAdapter({
    repoRoot: ROOT,
    localRootsOverride: ["examples/intelligence-lab/research-wave2"],
  });

  const { run: run2, reassessment } = await runReassessment({
    adapters: [adapterWave2],
    assets,
    runId: "intel-demo-wave2",
    startedAt: "2026-05-02T12:00:00.000Z",
    finishedAt: "2026-05-02T12:00:01.000Z",
    assessedAt: "2026-05-02T12:00:00.000Z",
    synthetic: true,
    priorExposures: run1.exposures,
    priorRecommendations: run1.recommendations,
    reassessmentReason: "Synthetic correction narrowed MLWE scope; libpqclite advisory retracted.",
  });

  const summary1 = summarizeImpact(run1);
  const summary2 = summarizeImpact(run2);

  await fs.writeFile(
    path.join(OUT, "intelligence-demo-wave1.json"),
    JSON.stringify(run1, null, 2)
  );
  await fs.writeFile(
    path.join(OUT, "intelligence-demo-wave2.json"),
    JSON.stringify({ run: run2, transitions: reassessment.transitions }, null, 2)
  );
  await fs.writeFile(
    path.join(OUT, "executive-impact-report.md"),
    executiveSummary(
      "Executive impact report (wave 1 — pre-correction)",
      run1.findings,
      run1.exposures,
      run1.recommendations
    ) +
      "\n\n---\n\n" +
      executiveSummary(
        "Executive impact report (wave 2 — after correction/retraction)",
        run2.findings,
        run2.exposures,
        run2.recommendations,
        reassessment.transitions
      )
  );

  console.log("SYNTHETIC intelligence demo complete.");
  console.log("Wave1 summary:", summary1);
  console.log("Wave2 summary:", summary2);
  console.log("Transitions:", reassessment.transitions.length);
  console.log("Evidence written to", OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

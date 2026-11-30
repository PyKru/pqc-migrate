#!/usr/bin/env tsx
/**
 * Emergency CVR exercise — Anthropic announcement response pack.
 * SYNTHETIC / SECONDARY fixtures. Does not claim any real algorithm is broken.
 */
import { promises as fs } from "node:fs";
import path from "node:path";
import {
  createLocalFixtureAdapter,
  runEmergencyCvr,
} from "../intelligence";
import type { CryptographicAsset } from "../discovery/types";

const ROOT = path.resolve(import.meta.dirname, "..");
const LAB = path.join(ROOT, "examples/cvr-lab");
const OUT = path.join(ROOT, "docs/evidence/cvr");

async function main(): Promise<void> {
  await fs.mkdir(OUT, { recursive: true });
  const raw = JSON.parse(
    await fs.readFile(
      path.join(LAB, "inventory/announcement-response-estate.json"),
      "utf8",
    ),
  ) as { assets: CryptographicAsset[] };

  const adapter = createLocalFixtureAdapter({
    repoRoot: ROOT,
    localRootsOverride: ["examples/cvr-lab/research"],
  });

  const result = await runEmergencyCvr({
    adapters: [adapter],
    assets: raw.assets,
    exerciseLabel: "Anthropic announcement — Emergency CVR exercise",
    runId: "cvr-anthropic-exercise-1",
    startedAt: "2026-11-30T20:00:00.000Z",
    finishedAt: "2026-11-30T20:00:02.000Z",
    synthetic: true,
  });

  await fs.writeFile(
    path.join(OUT, "anthropic-announcement-cvr.json"),
    JSON.stringify(result, null, 2),
  );

  const md: string[] = [];
  md.push("# Emergency CVR — Anthropic announcement exercise");
  md.push("");
  md.push(
    "> SYNTHETIC / SECONDARY exercise. Does **not** claim Anthropic broke a deployed algorithm.",
  );
  md.push("");
  md.push("## Executive brief");
  for (const line of result.executiveBrief) md.push(`- ${line}`);
  md.push("");
  md.push("## Stages");
  for (const s of result.stages) {
    md.push(`### ${s.stage} — ${s.status}`);
    md.push(s.summary);
    md.push("");
  }
  md.push("## Strategies");
  for (const s of result.strategies) {
    md.push(`- **${s.findingId}** role=\`${s.roleClass}\` kind=\`${s.kind}\``);
    for (const p of s.prohibitions.slice(0, 3)) md.push(`  - prohibition: ${p}`);
  }
  md.push("");
  md.push("## Assurance boundaries (unchanged)");
  md.push(
    `- INV-CUST: \`${result.assuranceBoundaries.invCustStatus}\` (${result.assuranceBoundaries.invCustCommits.join(", ")})`,
  );
  md.push(
    `- E2E exposure-decision: \`${result.assuranceBoundaries.e2eExposureVerdict}\``,
  );
  md.push("");
  md.push("## Limitations");
  for (const l of result.limitations.slice(0, 8)) md.push(`- ${l}`);

  await fs.writeFile(path.join(OUT, "anthropic-announcement-cvr.md"), md.join("\n"));
  console.log(md.join("\n"));
  console.log(`\nWrote ${path.join(OUT, "anthropic-announcement-cvr.json")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

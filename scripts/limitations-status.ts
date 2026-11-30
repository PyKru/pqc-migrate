#!/usr/bin/env tsx
/**
 * Emit machine-readable limitations dashboard for evidence packs.
 * Does not claim resolution — reports gate metadata + file presence.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

interface GateStatus {
  track: number;
  gate: string;
  productId?: string;
  productVersion?: string;
  releaseBlockingForPlatform: boolean;
  gateDoc: string;
  statusHint: string;
}

async function readGate(rel: string): Promise<string> {
  return fs.readFile(path.join(process.cwd(), rel), "utf8");
}

function field(body: string, label: string): string | undefined {
  const needle = `**${label}:**`;
  const lower = body.toLowerCase();
  const idx = lower.indexOf(needle.toLowerCase());
  if (idx >= 0) {
    const lineStart = idx + needle.length;
    const lineEnd = body.indexOf("\n", lineStart);
    const line = body.slice(lineStart, lineEnd < 0 ? undefined : lineEnd);
    return line.replace(/\*\*/g, "").trim();
  }
  if (/^status$/i.test(label)) {
    const marker = "## Status";
    const statusIdx = lower.indexOf(marker.toLowerCase());
    if (statusIdx >= 0) {
      const after = body.slice(statusIdx + marker.length).replace(/^\s+/, "");
      const line = after.split("\n").find((l) => l.trim().length > 0) ?? "";
      return line.replace(/\*\*/g, "").trim();
    }
  }
  return undefined;
}

async function main() {
  const gates: GateStatus[] = [];

  const specs: Array<{
    track: number;
    dir: string;
    product?: boolean;
  }> = [
    { track: 1, dir: "gates/pqc-correctness" },
    { track: 2, dir: "gates/runtime-visibility", product: true },
    { track: 3, dir: "gates/hsm-kms", product: true },
    { track: 4, dir: "gates/security-assurance" },
  ];

  for (const s of specs) {
    const gateDoc = `${s.dir}/GATE.md`;
    const body = await readGate(gateDoc);
    const blocking = /Release-blocking for platform:\*\* \*\*yes/i.test(body);
    gates.push({
      track: s.track,
      gate: s.dir.split("/")[1],
      productId: field(body, "Product id"),
      productVersion: field(body, "Product version"),
      releaseBlockingForPlatform: blocking,
      gateDoc,
      statusHint: field(body, "Status") ?? "unknown",
    });
  }

  const limitations = await fs.readFile(
    path.join(process.cwd(), "LIMITATIONS.md"),
    "utf8",
  );

  const snapshot = {
    generatedAt: new Date().toISOString(),
    principle:
      "Limitations remain visible and measurable; gates resolve them progressively.",
    claimsNoLimitations: false,
    limitationsDocBytes: Buffer.byteLength(limitations, "utf8"),
    tracks: gates,
    commands: {
      pqc: "npm run test:gate:pqc",
      runtime: "npm run test:gate:runtime",
      hsmKms: "npm run test:gate:hsm-kms",
      security: "npm run test:gate:security",
      all: "npm run test:gates",
    },
  };

  const outDir = path.join(process.cwd(), "docs/evidence");
  await fs.mkdir(outDir, { recursive: true });
  const outPath = path.join(outDir, "limitations-status.json");
  await fs.writeFile(outPath, JSON.stringify(snapshot, null, 2));
  console.log(JSON.stringify(snapshot, null, 2));
  console.error(`Wrote ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

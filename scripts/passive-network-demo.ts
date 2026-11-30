#!/usr/bin/env tsx
/**
 * Deterministic SYNTHETIC passive network cryptographic discovery demo.
 * Local telemetry only — no outbound connections.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import {
  runDiscovery,
  discoveryInventoryToCbom,
  ingestPassiveTelemetryRoots,
  correlatePassiveEvents,
} from "../discovery";

const ROOT = path.resolve(import.meta.dirname, "..");
const PASSIVE = path.join(ROOT, "examples/discovery-lab/passive-telemetry");
const OUT = path.join(ROOT, "docs/evidence/discovery/passive-network");

async function main(): Promise<void> {
  await fs.mkdir(OUT, { recursive: true });

  const ingested = await ingestPassiveTelemetryRoots([PASSIVE], {
    maxFileBytes: 2_000_000,
    maxRecords: 50_000,
    ingestedAt: "2026-06-02T12:00:00.000Z",
  });
  const { correlated, flowOnly } = correlatePassiveEvents(ingested.events);

  const inventory = await runDiscovery({
    filesystemRoots: [],
    passiveTelemetryRoots: [PASSIVE],
    includeCollectors: ["passive-network"],
  });

  // Active allowlist does NOT include vendor-appliance — prove passive-only visibility
  const activeAllowlist = new Set([
    "legacy-internal.acme-lab.example:443",
    "modern.acme-lab.example:443",
  ]);
  const passiveOnly = inventory.assets.filter(
    (a) => a.endpoint && !activeAllowlist.has(a.endpoint) && a.metadata?.passiveOnly === "true",
  );

  const netflowNonCrypto = flowOnly.filter((e) => e.provider === "netflow");
  const report = {
    kind: "pqc-migrate-passive-network-demo",
    synthetic: true,
    packageVersion: "0.1.0",
    summary: {
      filesRead: ingested.stats.filesRead,
      recordsSeen: ingested.stats.recordsSeen,
      tlsEvents: ingested.stats.tlsEvents,
      flowOnlyNonCrypto: flowOnly.length,
      correlatedTlsObservations: correlated.length,
      inventoryAssets: inventory.assets.length,
      passiveOnlyAssetsNotOnActiveAllowlist: passiveOnly.map((a) => a.endpoint),
      netflowRecordsWithoutTlsClaim: netflowNonCrypto.length,
    },
    coverageLimitations: [
      "SYNTHETIC fixtures only — not organizational telemetry.",
      "No outbound network connections were made.",
      "Passive visibility ≠ complete estate inventory.",
      "Ordinary NetFlow/IPFIX does not establish TLS negotiation.",
      "TLS 1.3 cipher suites do not identify key-exchange groups.",
      "QUIC/HTTP3 not covered by these TCP-oriented fixtures.",
      "No observed traffic does not mean no cryptographic asset exists.",
    ],
    assets: inventory.assets.map((a) => ({
      assetId: a.assetId,
      endpoint: a.endpoint,
      observationKind: a.observationKind,
      protocolVersion: a.protocolVersion,
      negotiatedCipher: a.negotiatedCipher,
      algorithm: a.algorithm,
      parameterSet: a.parameterSet,
      discoverySources: a.discoverySources,
      selectedKeyExchangeGroup: a.metadata?.selectedKeyExchangeGroup,
      limitations: a.evidence.flatMap((e) => e.notes ?? []).slice(0, 6),
    })),
  };

  await fs.writeFile(path.join(OUT, "passive-network-demo.json"), JSON.stringify(report, null, 2));
  await fs.writeFile(
    path.join(OUT, "passive-network-inventory.json"),
    JSON.stringify(inventory, null, 2),
  );
  await fs.writeFile(
    path.join(OUT, "passive-network-cbom.json"),
    JSON.stringify(discoveryInventoryToCbom(inventory), null, 2),
  );

  const md = [
    "# Passive network discovery demo (SYNTHETIC)",
    "",
    "## Verdict highlights",
    `- Correlated TLS observations: **${correlated.length}**`,
    `- Flow-only non-crypto records (incl. NetFlow): **${flowOnly.length}**`,
    `- Passive-only endpoints absent from active allowlist: ${passiveOnly.map((a) => `\`${a.endpoint}\``).join(", ") || "(none)"}`,
    `- NetFlow records without TLS claim: **${netflowNonCrypto.length}**`,
    "",
    "## Coverage limitations",
    ...report.coverageLimitations.map((l) => `- ${l}`),
  ].join("\n");
  await fs.writeFile(path.join(OUT, "passive-network-demo.md"), md);

  console.log(md);
  console.log("\nEvidence written to", OUT);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

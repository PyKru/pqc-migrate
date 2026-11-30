import { randomUUID } from "node:crypto";
import { certificatesCollector } from "./collectors/certificates";
import type { DiscoveryCollector } from "./collectors/contract";
import { dependenciesCollector } from "./collectors/dependencies";
import { sourceCodeCollector } from "./collectors/source-code";
import { sshCollector } from "./collectors/ssh";
import { tlsEndpointCollector } from "./collectors/tls-endpoint";
import { deduplicateAssets } from "./identity";
import {
  buildDiscoveryScope,
  type DiscoveryScopeInput,
} from "./scope";
import type {
  CollectorFailure,
  DiscoveryObservation,
  DiscoveryRunResult,
} from "./types";
import {
  DISCOVERY_PACKAGE_VERSION,
  DISCOVERY_SCHEMA_VERSION,
} from "./types";

const REGISTRY: DiscoveryCollector[] = [
  certificatesCollector,
  tlsEndpointCollector,
  sourceCodeCollector,
  dependenciesCollector,
  sshCollector,
];

export function listCollectors(): Array<{ id: string; version: string }> {
  return REGISTRY.map((c) => ({ id: c.id, version: c.version }));
}

export async function runDiscovery(
  input: DiscoveryScopeInput = {},
): Promise<DiscoveryRunResult> {
  const scope = buildDiscoveryScope(input);
  const runId = randomUUID();
  const startedAt = new Date().toISOString();
  const observations: DiscoveryObservation[] = [];
  const failures: CollectorFailure[] = [];

  const selected = REGISTRY.filter((c) =>
    scope.includeCollectors.includes(c.id),
  );

  for (const collector of selected) {
    try {
      const result = await collector.collect({
        scope,
        runId,
        nowIso: new Date().toISOString(),
      });
      observations.push(...result.observations);
      failures.push(...result.failures);
    } catch (err) {
      failures.push({
        collectorId: collector.id,
        status: "failed",
        code: "COLLECTOR_CRASH",
        message: err instanceof Error ? err.message : String(err),
        retriable: true,
      });
    }
  }

  const finishedAt = new Date().toISOString();
  const assets = deduplicateAssets(observations, finishedAt);

  const byType: Record<string, number> = {};
  let quantumVulnerable = 0;
  let quantumResistant = 0;
  let inferredOnly = 0;
  for (const a of assets) {
    byType[a.assetType] = (byType[a.assetType] ?? 0) + 1;
    if (a.quantumClassification === "QUANTUM_VULNERABLE") quantumVulnerable++;
    if (a.quantumClassification === "QUANTUM_RESISTANT") quantumResistant++;
    if (a.observationKind === "INFERRED") inferredOnly++;
  }

  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId,
    startedAt,
    finishedAt,
    scope,
    assets,
    failures,
    summary: {
      totalAssets: assets.length,
      byType,
      quantumVulnerable,
      quantumResistant,
      inferredOnly,
      collectorFailures: failures.filter((f) => f.status === "failed" || f.status === "timeout")
        .length,
    },
    limitations: [
      "Local-first discovery; no silent upload",
      "Source and dependency findings are not runtime proof",
      "TLS probes require explicit allowlist + authorizeTls",
      "Private keys are never collected",
      "Cloud/infrastructure collectors are not implemented in this milestone",
      "Symlinks are not followed",
    ],
  };
}

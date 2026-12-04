/**
 * CRI-Discovery multi-collector orchestration — SoT after
 * CRI-TRANSFORM-01-B40 leaf extract (TX-P4-DISC ninth reversible leaf).
 *
 * Extracted from `discovery/orchestrator.ts` (compatibility re-export retained
 * at old path). Local-first discovery orchestration only — no silent upload;
 * TLS probes still require authorizeTls; private keys never collected. Does
 * not merge Model A/B inventories (ADR 0002). Holds unchanged.
 */

import { randomUUID } from "node:crypto";
import { certificatesCollector } from "../../discovery/collectors/certificates";
import type { DiscoveryCollector } from "../../discovery/collectors/contract";
import { dependenciesCollector } from "../../discovery/collectors/dependencies";
import { kubernetesTlsCollector } from "../../discovery/collectors/kubernetes-tls";
import { passiveNetworkCollector } from "../../discovery/collectors/passive-network";
import { jwksCollector } from "../../discovery/collectors/jwks";
import { pkcs12Collector } from "../../discovery/collectors/pkcs12";
import { sourceCodeCollector } from "../../discovery/collectors/source-code";
import { sshCollector } from "../../discovery/collectors/ssh";
import { apacheTlsCollector } from "../../discovery/collectors/apache-tls";
import { tlsConfigCollector } from "../../discovery/collectors/tls-config";
import { tlsEndpointCollector } from "../../discovery/collectors/tls-endpoint";
import { deriveCollectorExecutionState } from "./execution-state";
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
import { mintInventoryCustodyReceiptsForAssets } from "./inventory-custody";

const REGISTRY: DiscoveryCollector[] = [
  certificatesCollector,
  pkcs12Collector,
  jwksCollector,
  tlsEndpointCollector,
  sourceCodeCollector,
  dependenciesCollector,
  sshCollector,
  kubernetesTlsCollector,
  tlsConfigCollector,
  apacheTlsCollector,
  passiveNetworkCollector,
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

  let inventoryCustodyReceipts: DiscoveryRunResult["inventoryCustodyReceipts"];
  try {
    inventoryCustodyReceipts = mintInventoryCustodyReceiptsForAssets(assets, {
      maxBytes: scope.maxFileBytes,
    });
  } catch {
    inventoryCustodyReceipts = [];
  }

  // Additive run completeness — standing limitations[] banners alone do not
  // force COMPLETED_WITH_LIMITATIONS (CRI-COLLECT-01 contract §4.3).
  const certificatesOnly =
    scope.includeCollectors.length === 1 &&
    scope.includeCollectors[0] === "certificates";
  const executionState = deriveCollectorExecutionState({
    failures,
    focusCollectorId: certificatesOnly ? "certificates" : undefined,
  });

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
    executionState,
    inventoryCustodyReceipts,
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
      "Inventory custody receipts authenticate path+digest bindings for exposure decisions (INV-CUST)",
      ...(scope.passiveTelemetryRoots.length
        ? [
            "Passive telemetry is local-file ingestion only — no outbound network during import",
            "Passive observation ≠ complete network inventory; missing events ≠ missing assets",
            "Ordinary NetFlow/IPFIX without explicit TLS enrichment is not cryptographic evidence",
            "TLS 1.3 cipher suites do not identify key-exchange groups",
            "Passive reachability is historical observation, not proof the endpoint is currently reachable",
            "QUIC/HTTP3 coverage depends on telemetry source support (not assumed)",
          ]
        : []),
    ],
  };
}

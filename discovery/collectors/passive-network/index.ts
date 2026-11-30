/**
 * Passive network cryptographic discovery collector.
 * Local telemetry only — no outbound connections, no TLS decryption.
 */

import type { CollectorContext, CollectorResult, DiscoveryCollector } from "../contract";
import { COLLECTOR_VERSION } from "../contract";
import { ingestZeekRoot } from "./adapters/zeek";
import { ingestSuricataRoot } from "./adapters/suricata";
import { ingestNetflowRoot } from "./adapters/netflow";
import { ingestNormalizedRoot } from "./adapters/normalized";
import { correlatePassiveEvents } from "./correlate";
import {
  assertNoTlsFromFlowOnly,
  correlatedToObservations,
} from "./to-observations";
import { buildPassiveArtifactManifest } from "./integrity";
import type { NormalizedPassiveEvent, PassiveIngestResult } from "./types";

function mergeIngest(
  parts: PassiveIngestResult[],
  ingestedAt: string,
): PassiveIngestResult {
  const events: NormalizedPassiveEvent[] = [];
  const failures: PassiveIngestResult["failures"] = [];
  const stats = {
    filesRead: 0,
    recordsSeen: 0,
    tlsEvents: 0,
    flowOnlyEvents: 0,
    skippedNonCrypto: 0,
  };
  for (const p of parts) {
    events.push(...p.events);
    failures.push(...p.failures);
    stats.filesRead += p.stats.filesRead;
    stats.recordsSeen += p.stats.recordsSeen;
    stats.tlsEvents += p.stats.tlsEvents;
    stats.flowOnlyEvents += p.stats.flowOnlyEvents;
    stats.skippedNonCrypto += p.stats.skippedNonCrypto;
  }
  return {
    events,
    failures,
    stats,
    artifactManifest: buildPassiveArtifactManifest(events, ingestedAt),
  };
}

export async function ingestPassiveTelemetryRoots(
  roots: string[],
  options: { maxFileBytes: number; maxRecords: number; ingestedAt: string },
): Promise<PassiveIngestResult> {
  const parts: PassiveIngestResult[] = [];
  for (const root of roots) {
    parts.push(await ingestZeekRoot(root, options));
    parts.push(await ingestSuricataRoot(root, options));
    parts.push(await ingestNetflowRoot(root, options));
    parts.push(await ingestNormalizedRoot(root, options));
  }
  return mergeIngest(parts, options.ingestedAt);
}

export const passiveNetworkCollector: DiscoveryCollector = {
  id: "passive-network",
  version: COLLECTOR_VERSION,
  async collect(ctx: CollectorContext): Promise<CollectorResult> {
    const roots = ctx.scope.passiveTelemetryRoots;
    if (!roots.length) {
      return {
        collectorId: "passive-network",
        observations: [],
        failures: [
          {
            collectorId: "passive-network",
            status: "skipped",
            code: "NO_PASSIVE_ROOTS",
            message: "no passiveTelemetryRoots in discovery scope",
            retriable: false,
          },
        ],
      };
    }

    const ingested = await ingestPassiveTelemetryRoots(roots, {
      maxFileBytes: ctx.scope.maxFileBytes,
      maxRecords: ctx.scope.maxPassiveRecords,
      ingestedAt: ctx.nowIso,
    });

    const { correlated, flowOnly } = correlatePassiveEvents(ingested.events);
    assertNoTlsFromFlowOnly(flowOnly);

    const observations = correlatedToObservations(correlated, {
      runId: ctx.runId,
      nowIso: ctx.nowIso,
    });

    const failures: CollectorResult["failures"] = ingested.failures.map((f) => ({
      collectorId: "passive-network",
      status: "partial" as const,
      code: f.code,
      message: f.path ? `${f.message} (${f.path})` : f.message,
      retriable: false,
    }));

    failures.push({
      collectorId: "passive-network",
      status: "ok",
      code: "PASSIVE_INGEST_STATS",
      message: JSON.stringify({
        ...ingested.stats,
        correlatedTlsAssets: correlated.length,
        flowOnlyNonCrypto: flowOnly.length,
        note: "No observed traffic does not mean no cryptographic asset exists.",
      }),
      retriable: false,
    });

    return {
      collectorId: "passive-network",
      observations,
      failures,
    };
  },
};

export * from "./types";
export { correlatePassiveEvents } from "./correlate";
export { hasExplicitTlsEnrichment } from "./adapters/netflow";
export {
  buildPassiveArtifactManifest,
  digestsFromInventory,
  verifyPassiveArtifactDigests,
  verifyPassiveArtifactManifest,
  verifyPassiveInventoryArtifacts,
} from "./integrity";
export {
  createVerifiedArtifactSnapshot,
  createVerifiedArtifactSnapshotSync,
  assertSnapshotDigestIntact,
  trustHandleFromSnapshot,
} from "./verified-snapshot";
export type { VerifiedArtifactSnapshot } from "./verified-snapshot";

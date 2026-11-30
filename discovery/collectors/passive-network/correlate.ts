/**
 * Correlate passive events by connection id / 5-tuple without collapsing distinct services.
 * Deduplicate duplicate records while preserving multi-sensor provenance.
 */

import type { NormalizedPassiveEvent } from "./types";

export interface CorrelatedPassiveObservation {
  correlationId: string;
  primary: NormalizedPassiveEvent;
  supporting: NormalizedPassiveEvent[];
  sensorIds: string[];
  unresolvedIdentity: string[];
}

function tupleKey(ev: NormalizedPassiveEvent): string {
  if (ev.connection.connectionId) {
    return `uid:${ev.connection.connectionId}`;
  }
  const c = ev.connection;
  return [
    c.sourceAddress ?? "",
    c.sourcePort ?? "",
    c.destinationAddress ?? "",
    c.destinationPort ?? "",
    c.transport ?? "",
    ev.tls?.serverName ?? "",
    ev.observedAt?.slice(0, 13) ?? "", // hour bucket — avoid over-merge across days
  ].join("|");
}

function contentFingerprint(ev: NormalizedPassiveEvent): string {
  return [
    ev.tls?.negotiatedVersion ?? "",
    ev.tls?.negotiatedCipherSuite ?? "",
    ev.tls?.selectedKeyExchangeGroup ?? "",
    ev.tls?.serverName ?? "",
    ev.certificates?.[0]?.fingerprintSha256 ?? "",
    ev.source.sourceArtifactHash,
    ev.source.sourceRecordId ?? "",
  ].join("~");
}

/**
 * Group TLS cryptographic events. Flow-only events are returned uncorrelated (no TLS asset).
 */
export function correlatePassiveEvents(
  events: NormalizedPassiveEvent[],
): {
  correlated: CorrelatedPassiveObservation[];
  flowOnly: NormalizedPassiveEvent[];
} {
  const flowOnly = events.filter((e) => !e.cryptographicEvidence);
  const tlsEvents = events.filter((e) => e.cryptographicEvidence);

  const groups = new Map<string, NormalizedPassiveEvent[]>();
  for (const ev of tlsEvents) {
    const key = tupleKey(ev);
    const list = groups.get(key) ?? [];
    list.push(ev);
    groups.set(key, list);
  }

  const correlated: CorrelatedPassiveObservation[] = [];
  for (const [key, group] of [...groups.entries()].sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    // Deduplicate identical content+sensor, keep distinct sensors
    const seen = new Map<string, NormalizedPassiveEvent>();
    for (const ev of group) {
      const fp = `${ev.source.sensorId ?? "default"}::${contentFingerprint(ev)}`;
      if (!seen.has(fp)) seen.set(fp, ev);
    }
    const unique = [...seen.values()].sort((a, b) =>
      a.eventId.localeCompare(b.eventId),
    );
    const primary = unique[0]!;
    const supporting = unique.slice(1);
    const unresolved: string[] = [];
    if (!primary.connection.destinationAddress && !primary.tls?.serverName) {
      unresolved.push("No stable server identity (missing destination address and SNI).");
    }
    if (
      unique.some((u) => u.connection.destinationAddress) &&
      new Set(unique.map((u) => u.connection.destinationAddress).filter(Boolean)).size > 1
    ) {
      unresolved.push(
        "Multiple destination addresses for correlated records — possible NAT/load-balancer ambiguity.",
      );
    }

    correlated.push({
      correlationId: `corr:${key}`,
      primary,
      supporting,
      sensorIds: [
        ...new Set(
          unique
            .map((u) => u.source.sensorId)
            .filter((s): s is string => Boolean(s)),
        ),
      ],
      unresolvedIdentity: unresolved,
    });
  }

  return { correlated, flowOnly };
}

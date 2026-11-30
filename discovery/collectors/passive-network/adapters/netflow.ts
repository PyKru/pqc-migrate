/**
 * NetFlow / IPFIX adapter — critical negative path.
 * Ordinary flow records MUST NOT produce TLS cryptographic observations.
 * Enriched records may only claim TLS when provenance explicitly carries crypto metadata.
 */

import type { NormalizedPassiveEvent, PassiveIngestResult } from "../types";
import { PASSIVE_NORMALIZER_VERSION, PASSIVE_PARSER_VERSION } from "../types";
import {
  detectProviderFromPath,
  listTelemetryFiles,
  readBoundedText,
  splitLinesBounded,
} from "./common";

function str(v: unknown): string | undefined {
  if (typeof v === "string" && v.trim()) return v.trim();
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return undefined;
}

function num(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim()) {
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

/**
 * Returns true only when the record itself embeds TLS metadata with explicit provenance.
 * Port 443 alone is never enough.
 */
export function hasExplicitTlsEnrichment(row: Record<string, unknown>): boolean {
  const tls = row.tls;
  if (tls && typeof tls === "object" && !Array.isArray(tls)) {
    const t = tls as Record<string, unknown>;
    const provenance = str(t.provenance) ?? str(row.tls_metadata_provenance);
    if (!provenance) return false;
    return Boolean(str(t.version) || str(t.cipher) || str(t.cipher_suite));
  }
  const provenance = str(row.tls_metadata_provenance);
  if (!provenance) return false;
  return Boolean(str(row.tls_version) || str(row.tls_cipher));
}

function flowToEvent(
  row: Record<string, unknown>,
  sourcePath: string,
  hash: string,
  ingestedAt: string,
  index: number,
  byteLength?: number,
): NormalizedPassiveEvent {
  const dstPort = num(row.dst_port ?? row.destinationPort ?? row.dstport ?? row.l4_dst_port);
  const proto = (str(row.proto ?? row.protocol) ?? "tcp").toLowerCase();
  const enriched = hasExplicitTlsEnrichment(row);

  if (!enriched) {
    return {
      eventId: `netflow:${str(row.flow_id) ?? index}:${index}`,
      provider: "netflow",
      eventType: "flow",
      cryptographicEvidence: false,
      observedAt: str(row.timestamp) ?? str(row.flow_start),
      source: {
        provider: "netflow",
        sourceRecordId: str(row.flow_id),
        sourcePath,
        sourceArtifactHash: hash,
        sourceArtifactByteLength: byteLength,
        ingestedAt,
        parserVersion: PASSIVE_PARSER_VERSION,
        normalizerVersion: PASSIVE_NORMALIZER_VERSION,
      },
      connection: {
        sourceAddress: str(row.src_ip ?? row.sourceIPv4Address ?? row.srcaddr),
        sourcePort: num(row.src_port ?? row.sourcePort ?? row.l4_src_port),
        destinationAddress: str(row.dst_ip ?? row.destinationIPv4Address ?? row.dstaddr),
        destinationPort: dstPort,
        transport: proto,
        connectionId: str(row.flow_id),
      },
      limitations: [
        "Ordinary NetFlow/IPFIX does not contain TLS handshake metadata.",
        dstPort === 443
          ? "TCP/UDP port 443 alone does not establish a TLS handshake observation."
          : "No cryptographic metadata present in flow record.",
        proto === "udp"
          ? "UDP flow alone does not establish QUIC or TLS."
          : "Flow metadata is communication context only.",
      ],
    };
  }

  const tlsObj =
    row.tls && typeof row.tls === "object"
      ? (row.tls as Record<string, unknown>)
      : row;
  const version = str(tlsObj.version) ?? str(row.tls_version);
  const cipher = str(tlsObj.cipher) ?? str(tlsObj.cipher_suite) ?? str(row.tls_cipher);
  const provenance =
    str((tlsObj as Record<string, unknown>).provenance) ??
    str(row.tls_metadata_provenance) ??
    "unknown-enrichment";

  return {
    eventId: `netflow-enriched:${str(row.flow_id) ?? index}:${index}`,
    provider: "netflow",
    eventType: "tls-handshake",
    cryptographicEvidence: true,
    observedAt: str(row.timestamp),
    source: {
      provider: "netflow",
      sourceRecordId: str(row.flow_id),
      sourcePath,
      sourceArtifactHash: hash,
      sourceArtifactByteLength: byteLength,
      ingestedAt,
      parserVersion: PASSIVE_PARSER_VERSION,
      normalizerVersion: PASSIVE_NORMALIZER_VERSION,
    },
    connection: {
      sourceAddress: str(row.src_ip ?? row.srcaddr),
      sourcePort: num(row.src_port),
      destinationAddress: str(row.dst_ip ?? row.dstaddr),
      destinationPort: dstPort,
      transport: proto,
      observedRole: "server",
      connectionId: str(row.flow_id),
    },
    tls: {
      negotiatedVersion: version,
      negotiatedCipherSuite: cipher,
      handshakeStatus: "unknown",
      fieldProvenance: {
        negotiatedVersion: "unknown",
        negotiatedCipherSuite: "unknown",
      },
    },
    limitations: [
      `TLS metadata accepted only because enrichment provenance is explicit: ${provenance}.`,
      "Enriched NetFlow is not a substitute for native handshake telemetry quality.",
    ],
  };
}

export async function ingestNetflowRoot(
  root: string,
  options: { maxFileBytes: number; maxRecords: number; ingestedAt: string },
): Promise<PassiveIngestResult> {
  const files = await listTelemetryFiles(root);
  const events: NormalizedPassiveEvent[] = [];
  const failures: PassiveIngestResult["failures"] = [];
  let recordsSeen = 0;
  let filesRead = 0;
  let tlsEvents = 0;
  let flowOnlyEvents = 0;
  let skippedNonCrypto = 0;

  for (const file of files) {
    if (detectProviderFromPath(file) !== "netflow" && !file.toLowerCase().includes("/netflow/")) {
      continue;
    }
    const read = await readBoundedText(file, options.maxFileBytes);
    if ("error" in read) {
      failures.push({ code: read.error, message: `Failed reading ${file}`, path: file });
      continue;
    }
    filesRead += 1;
    const { lines } = splitLinesBounded(read.text);
    for (let i = 0; i < lines.length; i++) {
      if (events.length >= options.maxRecords) break;
      let row: Record<string, unknown>;
      try {
        row = JSON.parse(lines[i]!) as Record<string, unknown>;
      } catch {
        failures.push({ code: "MALFORMED_JSON", message: "Invalid NetFlow JSONL", path: file });
        continue;
      }
      recordsSeen += 1;
      const ev = flowToEvent(
        row,
        file,
        read.hash,
        options.ingestedAt,
        i,
        read.byteLength,
      );
      events.push(ev);
      if (ev.cryptographicEvidence) tlsEvents += 1;
      else {
        flowOnlyEvents += 1;
        skippedNonCrypto += 1;
      }
    }
  }

  return {
    events,
    failures,
    stats: { filesRead, recordsSeen, tlsEvents, flowOnlyEvents, skippedNonCrypto },
  };
}

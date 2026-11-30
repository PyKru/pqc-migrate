/**
 * Suricata EVE JSON TLS event adapter.
 * JA3/JA4 are supporting fingerprints — not proof of negotiated algorithms.
 */

import type {
  NormalizedPassiveEvent,
  PassiveIngestResult,
  PassiveTlsFields,
} from "../types";
import { PASSIVE_NORMALIZER_VERSION, PASSIVE_PARSER_VERSION } from "../types";
import {
  detectProviderFromPath,
  extractOfferedGroupsFromRecord,
  inferKeyExchangeFromTls12Cipher,
  isTls13Version,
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

function eveToEvent(
  row: Record<string, unknown>,
  sourcePath: string,
  hash: string,
  ingestedAt: string,
  index: number,
  byteLength?: number,
): NormalizedPassiveEvent | null {
  const eventType = str(row.event_type);
  if (eventType && eventType !== "tls" && eventType !== "flow") {
    return null;
  }

  if (eventType === "flow" || (!row.tls && eventType !== "tls")) {
    return {
      eventId: `suricata-flow:${str(row.flow_id) ?? index}`,
      provider: "suricata",
      eventType: "flow",
      cryptographicEvidence: false,
      observedAt: str(row.timestamp),
      source: {
        provider: "suricata",
        sourceRecordId: str(row.flow_id),
        sourcePath,
        sourceArtifactHash: hash,
        sourceArtifactByteLength: byteLength,
        originalTimestamp: str(row.timestamp),
        ingestedAt,
        parserVersion: PASSIVE_PARSER_VERSION,
        normalizerVersion: PASSIVE_NORMALIZER_VERSION,
      },
      connection: {
        sourceAddress: str(row.src_ip),
        sourcePort: num(row.src_port),
        destinationAddress: str(row.dest_ip),
        destinationPort: num(row.dest_port),
        transport: str(row.proto)?.toLowerCase(),
        connectionId: str(row.flow_id),
      },
      limitations: [
        "Suricata flow event without TLS object is not cryptographic evidence.",
      ],
    };
  }

  const tls = (row.tls && typeof row.tls === "object" ? row.tls : row) as Record<
    string,
    unknown
  >;
  const version = str(tls.version);
  const cipher = str(tls.cipher) ?? str(tls.cipher_suite);
  const sni = str(tls.sni) ?? str(tls.server_name);
  const ja3Hash =
    typeof tls.ja3 === "object" && tls.ja3
      ? str((tls.ja3 as Record<string, unknown>).hash)
      : str(tls.ja3);
  const ja4 = str(tls.ja4);

  const onlyFingerprint = !version && !cipher && Boolean(ja3Hash || ja4);
  const cryptographicEvidence = Boolean(version || cipher);

  const limitations: string[] = [];
  if (onlyFingerprint) {
    limitations.push(
      "JA3/JA4 fingerprint alone does not establish negotiated TLS version, cipher, or key exchange.",
    );
  }
  if (isTls13Version(version) && cipher && !str(tls.curve) && !str(tls.named_group)) {
    limitations.push(
      "TLS 1.3 cipher suite does not identify key-exchange group; group left unknown.",
    );
  }

  let selectedKeyExchangeGroup = str(tls.curve) ?? str(tls.named_group) ?? str(tls.group);
  const advertisedGroups =
    extractOfferedGroupsFromRecord(tls) ?? extractOfferedGroupsFromRecord(row);
  const fieldProvenance: PassiveTlsFields["fieldProvenance"] = {};
  if (version) fieldProvenance.negotiatedVersion = "negotiated";
  if (cipher) fieldProvenance.negotiatedCipherSuite = "negotiated";
  if (sni) fieldProvenance.serverName = "client-hello";
  if (advertisedGroups?.length) {
    fieldProvenance.advertisedKeyExchangeGroups = "client-hello";
  }
  if (!selectedKeyExchangeGroup && cipher && !isTls13Version(version)) {
    selectedKeyExchangeGroup = inferKeyExchangeFromTls12Cipher(cipher);
  }
  if (selectedKeyExchangeGroup) fieldProvenance.selectedKeyExchangeGroup = "server-hello";
  const certPk = str(tls.certificate_key_alg);
  const certSig = str(tls.certificate_sig_alg);
  if (certPk) fieldProvenance.certificatePublicKeyAlgorithm = "certificate-metadata";
  if (certSig) fieldProvenance.certificateSignatureAlgorithm = "certificate-metadata";

  const subject = str(tls.subject);
  const issuer = str(tls.issuer);
  const fingerprint = str(tls.fingerprint) ?? str(tls.sha256);

  const handshakeStatus: PassiveTlsFields["handshakeStatus"] = str(tls.state)
    ?.toLowerCase()
    .includes("fail")
    ? "failed"
    : version || cipher
      ? "established"
      : "unknown";

  return {
    eventId: `suricata-tls:${str(row.flow_id) ?? index}:${index}`,
    provider: "suricata",
    eventType: cryptographicEvidence ? "tls-handshake" : onlyFingerprint ? "other" : "other",
    cryptographicEvidence,
    observedAt: str(row.timestamp),
    source: {
      provider: "suricata",
      sensorId: str(row.host) ?? str(row.sensor),
      sourceRecordId: str(row.flow_id),
      sourcePath,
      sourceArtifactHash: hash,
      sourceArtifactByteLength: byteLength,
      originalTimestamp: str(row.timestamp),
      ingestedAt,
      parserVersion: PASSIVE_PARSER_VERSION,
      normalizerVersion: PASSIVE_NORMALIZER_VERSION,
    },
    connection: {
      sourceAddress: str(row.src_ip),
      sourcePort: num(row.src_port),
      destinationAddress: str(row.dest_ip),
      destinationPort: num(row.dest_port),
      transport: str(row.proto)?.toLowerCase() ?? "tcp",
      observedRole: "server",
      connectionId: str(row.flow_id),
    },
    tls: {
      negotiatedVersion: version,
      negotiatedCipherSuite: cipher,
      serverName: sni,
      selectedKeyExchangeGroup: cryptographicEvidence ? selectedKeyExchangeGroup : undefined,
      advertisedKeyExchangeGroups: advertisedGroups,
      certificatePublicKeyAlgorithm: certPk,
      certificateSignatureAlgorithm: certSig,
      selectedSignatureScheme: str(tls.signature_algorithm) ?? str(tls.sigalg),
      handshakeStatus,
      ja3: ja3Hash,
      ja4,
      fieldProvenance,
    },
    certificates:
      fingerprint || subject
        ? [{ fingerprintSha256: fingerprint, subject, issuer }]
        : undefined,
    limitations,
  };
}

export async function ingestSuricataRoot(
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
    const detected = detectProviderFromPath(file);
    if (detected === "zeek" || detected === "netflow") continue;
    if (detected !== "suricata" && !file.toLowerCase().includes("/suricata/")) continue;

    const read = await readBoundedText(file, options.maxFileBytes);
    if ("error" in read) {
      failures.push({ code: read.error, message: `Failed reading ${file}`, path: file });
      continue;
    }
    filesRead += 1;
    const { lines, truncatedLines } = splitLinesBounded(read.text);
    if (truncatedLines) {
      failures.push({
        code: "LINE_TOO_LONG",
        message: `Skipped ${truncatedLines} oversized line(s)`,
        path: file,
      });
    }

    // Support JSON array or JSONL
    let rows: Record<string, unknown>[] = [];
    const trimmed = read.text.trim();
    if (trimmed.startsWith("[")) {
      try {
        const arr = JSON.parse(trimmed) as unknown;
        if (Array.isArray(arr)) {
          rows = arr.filter(
            (x): x is Record<string, unknown> =>
              Boolean(x) && typeof x === "object" && !Array.isArray(x),
          );
        }
      } catch {
        failures.push({ code: "MALFORMED_JSON", message: "Invalid JSON array", path: file });
        continue;
      }
    } else {
      for (const line of lines) {
        try {
          const v = JSON.parse(line) as unknown;
          if (v && typeof v === "object" && !Array.isArray(v)) {
            rows.push(v as Record<string, unknown>);
          }
        } catch {
          failures.push({
            code: "MALFORMED_JSON",
            message: "Invalid JSONL line",
            path: file,
          });
        }
      }
    }

    for (let i = 0; i < rows.length; i++) {
      if (events.length >= options.maxRecords) break;
      recordsSeen += 1;
      const ev = eveToEvent(
        rows[i]!,
        file,
        read.hash,
        options.ingestedAt,
        i,
        read.byteLength,
      );
      if (!ev) {
        skippedNonCrypto += 1;
        continue;
      }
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

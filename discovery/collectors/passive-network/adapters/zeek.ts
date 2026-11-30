/**
 * Zeek ssl.log / conn.log / x509.log adapter (JSON lines + labeled TSV).
 * Missing fields = missing evidence, never negative proof.
 */

import path from "node:path";
import type {
  NormalizedPassiveEvent,
  PassiveIngestResult,
  PassiveTlsFields,
} from "../types";
import {
  PASSIVE_NORMALIZER_VERSION,
  PASSIVE_PARSER_VERSION,
} from "../types";
import {
  detectProviderFromPath,
  extractOfferedGroupsFromRecord,
  inferKeyExchangeFromTls12Cipher,
  isTls13Version,
  listTelemetryFiles,
  readBoundedText,
  splitLinesBounded,
  tls13CipherImpliesKeyExchange,
} from "./common";

function parseJsonLine(line: string): Record<string, unknown> | null {
  try {
    const v = JSON.parse(line) as unknown;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return v as Record<string, unknown>;
    }
    return null;
  } catch {
    return null;
  }
}

function parseZeekTsv(lines: string[]): Record<string, string>[] {
  let fields: string[] | null = null;
  const rows: Record<string, string>[] = [];
  for (const line of lines) {
    if (line.startsWith("#fields")) {
      fields = line.replace(/^#fields\s+/, "").split(/\t/);
      continue;
    }
    if (line.startsWith("#")) continue;
    if (!fields) continue;
    const cols = line.split(/\t/);
    const row: Record<string, string> = {};
    for (let i = 0; i < fields.length; i++) {
      row[fields[i]!] = cols[i] ?? "";
    }
    rows.push(row);
  }
  return rows;
}

function str(v: unknown): string | undefined {
  if (typeof v === "string" && v.trim() && v !== "-" && v !== "(empty)") {
    return v.trim();
  }
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  return undefined;
}

function num(v: unknown): number | undefined {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() && v !== "-") {
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function handshakeStatus(row: Record<string, unknown>): PassiveTlsFields["handshakeStatus"] {
  const established = row.established;
  if (established === true || established === "T" || established === "true") {
    return "established";
  }
  const history = str(row.history) ?? "";
  if (history.includes("i") || history.includes("I")) return "incomplete";
  // established=false with no cipher → incomplete ClientHello / aborted before selection
  if (established === false || established === "F" || established === "false") {
    if (!str(row.cipher)) return "incomplete";
    return "failed";
  }
  return "unknown";
}

function sslRowToEvent(
  row: Record<string, unknown>,
  sourcePath: string,
  hash: string,
  ingestedAt: string,
  index: number,
  byteLength?: number,
): NormalizedPassiveEvent | null {
  const version = str(row.version) ?? str(row.ssl_version);
  const cipher = str(row.cipher);
  // Without version or cipher, this is not usable TLS crypto evidence
  const hasCrypto = Boolean(version || cipher || str(row.cert_chain_fps) || str(row.server_name));
  if (!hasCrypto && !str(row.uid)) return null;

  const fieldProvenance: PassiveTlsFields["fieldProvenance"] = {};
  if (version) fieldProvenance.negotiatedVersion = "negotiated";
  if (cipher) fieldProvenance.negotiatedCipherSuite = "negotiated";
  if (str(row.server_name)) fieldProvenance.serverName = "client-hello";

  let selectedKeyExchangeGroup = str(row.curve) ?? str(row.named_group) ?? str(row.group);
  const advertisedGroups = extractOfferedGroupsFromRecord(row);
  if (advertisedGroups?.length) {
    fieldProvenance.advertisedKeyExchangeGroups = "client-hello";
  }

  // Prefer explicit selected group; do not invent from TLS 1.3 cipher or from offers
  if (!selectedKeyExchangeGroup && cipher) {
    if (isTls13Version(version)) {
      // TLS 1.3 cipher ≠ key exchange
      void tls13CipherImpliesKeyExchange(cipher);
      selectedKeyExchangeGroup = undefined;
    } else {
      selectedKeyExchangeGroup = inferKeyExchangeFromTls12Cipher(cipher);
      if (selectedKeyExchangeGroup) {
        fieldProvenance.selectedKeyExchangeGroup = "negotiated";
      }
    }
  } else if (selectedKeyExchangeGroup) {
    fieldProvenance.selectedKeyExchangeGroup = "server-hello";
  }

  const limitations: string[] = [];
  if (isTls13Version(version) && cipher && !str(row.curve) && !str(row.named_group)) {
    limitations.push(
      "TLS 1.3 cipher suite does not identify key-exchange group; group left unknown.",
    );
  }
  if (!version) limitations.push("TLS version missing from Zeek record.");
  if (!cipher) limitations.push("Cipher suite missing from Zeek record.");
  if (advertisedGroups?.length && !selectedKeyExchangeGroup) {
    limitations.push(
      "Client offered key-exchange groups observed; server selection not established.",
    );
  }

  const certPk = str(row.server_key_alg) ?? str(row.certificate_key_alg);
  const certSig = str(row.server_sig_alg) ?? str(row.certificate_sig_alg);
  if (certPk) fieldProvenance.certificatePublicKeyAlgorithm = "certificate-metadata";
  if (certSig) fieldProvenance.certificateSignatureAlgorithm = "certificate-metadata";

  const fps = str(row.cert_chain_fps) ?? str(row.server_cert_sha256);
  const certificates = fps
    ? fps.split(",").map((fp) => ({ fingerprintSha256: fp.trim() })).filter((c) => c.fingerprintSha256)
    : undefined;

  const established = handshakeStatus(row);
  const cryptographicEvidence = Boolean(version || cipher);

  return {
    eventId: `zeek-ssl:${str(row.uid) ?? "nouid"}:${index}`,
    provider: "zeek",
    eventType: cryptographicEvidence ? "tls-handshake" : "other",
    cryptographicEvidence,
    observedAt: str(row.ts) ? new Date(Number(row.ts) * 1000 || Date.parse(String(row.ts))).toISOString() : undefined,
    source: {
      provider: "zeek",
      sensorId: str(row.sensor),
      sourceRecordId: str(row.uid),
      sourcePath,
      sourceArtifactHash: hash,
      sourceArtifactByteLength: byteLength,
      originalTimestamp: str(row.ts),
      ingestedAt,
      parserVersion: PASSIVE_PARSER_VERSION,
      normalizerVersion: PASSIVE_NORMALIZER_VERSION,
    },
    connection: {
      sourceAddress: str(row["id.orig_h"]) ?? str(row.id_orig_h) ?? str(row.originator_h),
      sourcePort: num(row["id.orig_p"] ?? row.id_orig_p ?? row.originator_p),
      destinationAddress: str(row["id.resp_h"]) ?? str(row.id_resp_h) ?? str(row.responder_h),
      destinationPort: num(row["id.resp_p"] ?? row.id_resp_p ?? row.responder_p),
      transport: "tcp",
      observedRole: "server",
      connectionId: str(row.uid),
    },
    tls: cryptographicEvidence
      ? {
          negotiatedVersion: version,
          negotiatedCipherSuite: cipher,
          serverName: str(row.server_name),
          alpn: str(row.next_protocol) ? [str(row.next_protocol)!] : undefined,
          selectedKeyExchangeGroup,
          advertisedKeyExchangeGroups: advertisedGroups,
          certificatePublicKeyAlgorithm: certPk,
          certificateSignatureAlgorithm: certSig,
          selectedSignatureScheme: str(row.sigalg) ?? str(row.signature_algorithm),
          handshakeStatus: established,
          ja3: str(row.ja3),
          fieldProvenance,
        }
      : undefined,
    certificates,
    limitations,
    rawExcerpt: {
      uid: str(row.uid) ?? "",
      version: version ?? "",
      cipher: cipher ?? "",
    },
  };
}

function connRowToEvent(
  row: Record<string, unknown>,
  sourcePath: string,
  hash: string,
  ingestedAt: string,
  index: number,
  byteLength?: number,
): NormalizedPassiveEvent {
  // conn.log alone is flow context — never TLS crypto evidence
  return {
    eventId: `zeek-conn:${str(row.uid) ?? index}:${index}`,
    provider: "zeek",
    eventType: "flow",
    cryptographicEvidence: false,
    observedAt: str(row.ts)
      ? new Date(Number(row.ts) * 1000 || Date.parse(String(row.ts))).toISOString()
      : undefined,
    source: {
      provider: "zeek",
      sourceRecordId: str(row.uid),
      sourcePath,
      sourceArtifactHash: hash,
      sourceArtifactByteLength: byteLength,
      originalTimestamp: str(row.ts),
      ingestedAt,
      parserVersion: PASSIVE_PARSER_VERSION,
      normalizerVersion: PASSIVE_NORMALIZER_VERSION,
    },
    connection: {
      sourceAddress: str(row["id.orig_h"] ?? row.id_orig_h),
      sourcePort: num(row["id.orig_p"] ?? row.id_orig_p),
      destinationAddress: str(row["id.resp_h"] ?? row.id_resp_h),
      destinationPort: num(row["id.resp_p"] ?? row.id_resp_p),
      transport: str(row.proto) ?? "tcp",
      connectionId: str(row.uid),
    },
    limitations: [
      "Zeek conn.log provides connection context only — not TLS negotiation evidence.",
    ],
  };
}

export async function ingestZeekRoot(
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
    if (detectProviderFromPath(file) === "suricata" || detectProviderFromPath(file) === "netflow") {
      continue;
    }
    const base = path.basename(file).toLowerCase();
    const isSsl = base.includes("ssl") || file.toLowerCase().includes("/ssl");
    const isConn = base.includes("conn") && !isSsl;
    const isX509 = base.includes("x509");
    if (!isSsl && !isConn && !isX509 && detectProviderFromPath(file) !== "zeek") {
      // Allow JSONL in zeek dirs that look like ssl records
      if (!file.toLowerCase().includes("/zeek/")) continue;
    }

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

    const looksTsv = lines.some((l) => l.startsWith("#fields"));
    const rows: Record<string, unknown>[] = looksTsv
      ? parseZeekTsv(lines)
      : lines
          .map(parseJsonLine)
          .filter((r): r is Record<string, unknown> => r !== null);

    for (let i = 0; i < rows.length; i++) {
      if (events.length >= options.maxRecords) break;
      recordsSeen += 1;
      const row = rows[i]!;
      if (isConn || (!isSsl && !isX509 && str(row.proto) && !str(row.cipher) && !str(row.version))) {
        const ev = connRowToEvent(
          row,
          file,
          read.hash,
          options.ingestedAt,
          i,
          read.byteLength,
        );
        events.push(ev);
        flowOnlyEvents += 1;
        skippedNonCrypto += 1;
        continue;
      }
      if (isX509 && !str(row.cipher)) {
        // Certificate metadata alone — attach as limited event
        events.push({
          eventId: `zeek-x509:${str(row.id) ?? i}`,
          provider: "zeek",
          eventType: "certificate",
          cryptographicEvidence: false,
          source: {
            provider: "zeek",
            sourceRecordId: str(row.id) ?? str(row.fingerprint),
            sourcePath: file,
            sourceArtifactHash: read.hash,
            sourceArtifactByteLength: read.byteLength,
            ingestedAt: options.ingestedAt,
            parserVersion: PASSIVE_PARSER_VERSION,
            normalizerVersion: PASSIVE_NORMALIZER_VERSION,
          },
          connection: {},
          certificates: [
            {
              fingerprintSha256: str(row.fingerprint) ?? str(row.sha256),
              subject: str(row.certificate_subject) ?? str(row.subject),
              issuer: str(row.certificate_issuer) ?? str(row.issuer),
            },
          ],
          limitations: [
            "x509.log certificate metadata without handshake context is not a TLS negotiation observation.",
          ],
        });
        skippedNonCrypto += 1;
        continue;
      }
      const ev = sslRowToEvent(
        row,
        file,
        read.hash,
        options.ingestedAt,
        i,
        read.byteLength,
      );
      if (!ev) {
        failures.push({
          code: "MALFORMED_RECORD",
          message: `Unusable Zeek record at index ${i}`,
          path: file,
        });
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

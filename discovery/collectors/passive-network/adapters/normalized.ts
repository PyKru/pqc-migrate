/**
 * Provider-neutral normalized passive event import.
 * External platforms can emit this shape without changing the crypto engine.
 */

import type { NormalizedPassiveEvent, PassiveIngestResult } from "../types";
import { PASSIVE_NORMALIZER_VERSION, PASSIVE_PARSER_VERSION } from "../types";
import {
  detectProviderFromPath,
  listTelemetryFiles,
  readBoundedText,
  splitLinesBounded,
} from "./common";

function isNormalizedEvent(v: unknown): v is NormalizedPassiveEvent {
  if (!v || typeof v !== "object" || Array.isArray(v)) return false;
  const o = v as Record<string, unknown>;
  return (
    typeof o.eventId === "string" &&
    typeof o.cryptographicEvidence === "boolean" &&
    typeof o.provider === "string" &&
    typeof o.eventType === "string"
  );
}

export async function ingestNormalizedRoot(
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
    if (
      detectProviderFromPath(file) !== "normalized" &&
      !file.toLowerCase().includes("/normalized/")
    ) {
      continue;
    }
    const read = await readBoundedText(file, options.maxFileBytes);
    if ("error" in read) {
      failures.push({ code: read.error, message: `Failed reading ${file}`, path: file });
      continue;
    }
    filesRead += 1;
    const { lines } = splitLinesBounded(read.text);
    const trimmed = read.text.trim();
    const rows: unknown[] = [];
    if (trimmed.startsWith("[")) {
      try {
        const arr = JSON.parse(trimmed) as unknown;
        if (Array.isArray(arr)) rows.push(...arr);
      } catch {
        failures.push({ code: "MALFORMED_JSON", message: "Invalid normalized array", path: file });
        continue;
      }
    } else {
      for (const line of lines) {
        try {
          rows.push(JSON.parse(line));
        } catch {
          failures.push({
            code: "MALFORMED_JSON",
            message: "Invalid normalized JSONL",
            path: file,
          });
        }
      }
    }

    for (const row of rows) {
      if (events.length >= options.maxRecords) break;
      recordsSeen += 1;
      if (!isNormalizedEvent(row)) {
        failures.push({
          code: "SCHEMA_INVALID",
          message: "Record does not match normalized passive event contract",
          path: file,
        });
        continue;
      }
      // Re-stamp ingestion metadata; preserve source artifact hash when present
      const ev: NormalizedPassiveEvent = {
        ...row,
        source: {
          ...row.source,
          provider: row.source?.provider ?? row.provider,
          sourcePath: row.source?.sourcePath ?? file,
          sourceArtifactHash: row.source?.sourceArtifactHash ?? read.hash,
          sourceArtifactByteLength:
            row.source?.sourceArtifactByteLength ?? read.byteLength,
          ingestedAt: options.ingestedAt,
          parserVersion: row.source?.parserVersion ?? PASSIVE_PARSER_VERSION,
          normalizerVersion: PASSIVE_NORMALIZER_VERSION,
        },
        limitations: [...(row.limitations ?? [])],
      };
      // Enforce: no crypto claim without cryptographicEvidence flag and tls fields
      if (ev.cryptographicEvidence && !ev.tls?.negotiatedVersion && !ev.tls?.negotiatedCipherSuite) {
        ev.cryptographicEvidence = false;
        ev.limitations.push(
          "Normalized event claimed cryptographicEvidence without version/cipher; demoted.",
        );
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

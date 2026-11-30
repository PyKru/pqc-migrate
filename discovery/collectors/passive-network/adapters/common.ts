import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { readFileNoFollow } from "../../../safe-fs";
import {
  DEFAULT_MAX_FILES_PER_ROOT,
  DEFAULT_MAX_LINE_LENGTH,
  isPathInside,
} from "../bounds";

export function sha256Text(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

export function sha256FileBuffer(buf: Buffer): string {
  return createHash("sha256").update(buf).digest("hex");
}

export async function listTelemetryFiles(
  root: string,
  maxFiles: number = DEFAULT_MAX_FILES_PER_ROOT,
): Promise<string[]> {
  const out: string[] = [];
  async function walk(dir: string, depth: number): Promise<void> {
    if (out.length >= maxFiles || depth > 8) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const ent of entries) {
      if (out.length >= maxFiles) return;
      const full = path.join(dir, ent.name);
      if (!isPathInside(root, full)) continue;
      if (ent.isSymbolicLink()) continue;
      if (ent.isDirectory()) {
        await walk(full, depth + 1);
      } else if (ent.isFile()) {
        const lower = ent.name.toLowerCase();
        if (
          lower.endsWith(".json") ||
          lower.endsWith(".jsonl") ||
          lower.endsWith(".log") ||
          lower.endsWith(".tsv") ||
          lower.endsWith(".eve")
        ) {
          out.push(full);
        }
      }
    }
  }
  await walk(root, 0);
  return out.sort();
}

export async function readBoundedText(
  filePath: string,
  maxFileBytes: number,
): Promise<{ text: string; hash: string; byteLength: number } | { error: string }> {
  try {
    const buf = (await readFileNoFollow(filePath, {
      maxBytes: maxFileBytes,
    })) as Buffer;
    const text = buf.toString("utf8");
    return { text, hash: sha256FileBuffer(buf), byteLength: buf.length };
  } catch (err) {
    const code = (err as { code?: string }).code;
    if (code === "FILE_TOO_LARGE") return { error: "FILE_TOO_LARGE" };
    if (code === "SYMLINK_REFUSED") return { error: "SYMLINK_REFUSED" };
    return {
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export function splitLinesBounded(
  text: string,
  maxLineLength: number = DEFAULT_MAX_LINE_LENGTH,
): { lines: string[]; truncatedLines: number } {
  const raw = text.split(/\r?\n/);
  let truncatedLines = 0;
  const lines: string[] = [];
  for (const line of raw) {
    if (!line.trim()) continue;
    if (line.length > maxLineLength) {
      truncatedLines += 1;
      continue;
    }
    lines.push(line);
  }
  return { lines, truncatedLines };
}

export function detectProviderFromPath(filePath: string): "zeek" | "suricata" | "netflow" | "normalized" | "unknown" {
  const lower = filePath.toLowerCase();
  if (lower.includes("/zeek/") || lower.includes("ssl.log") || lower.includes("conn.log") || lower.includes("x509.log")) {
    return "zeek";
  }
  if (lower.includes("/suricata/") || lower.includes("eve.json") || lower.includes(".eve")) {
    return "suricata";
  }
  if (lower.includes("/netflow/") || lower.includes("ipfix") || lower.includes("netflow")) {
    return "netflow";
  }
  if (lower.includes("/normalized/") || lower.includes("passive-normalized")) {
    return "normalized";
  }
  return "unknown";
}

/** TLS 1.3 cipher suites do not encode key exchange. */
export function tls13CipherImpliesKeyExchange(cipher: string): false {
  void cipher;
  return false;
}

/**
 * TLS GREASE group/cipher placeholders (RFC 8701): values of form 0x?a?a.
 * Preserve as opaque identifiers; never map to cryptographic algorithms.
 */
export function isGreaseTlsIdentifier(id: string): boolean {
  const s = id.trim();
  if (!s) return false;
  const hex = s.match(/^(?:0x)?([0-9a-f]{4})$/i);
  if (hex) {
    const v = parseInt(hex[1]!, 16);
    return (v & 0x0f0f) === 0x0a0a;
  }
  const n = Number(s);
  if (Number.isInteger(n) && n >= 0 && n <= 0xffff) {
    return (n & 0x0f0f) === 0x0a0a;
  }
  return /^GREASE$/i.test(s);
}

/**
 * Parse ClientHello supported_groups / offered group lists from telemetry.
 * Preserves original tokens (including GREASE and unknown ids); does not invent names.
 */
export function parseOfferedKeyExchangeGroups(
  raw: string | undefined,
): string[] | undefined {
  if (!raw?.trim()) return undefined;
  const parts = raw
    .split(/[,;|:\s]+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return undefined;
  // Preserve order and duplicates as observed
  return parts;
}

/** Zeek / Suricata field names that may carry ClientHello offered groups. */
export function extractOfferedGroupsFromRecord(
  row: Record<string, unknown>,
): string[] | undefined {
  const candidates = [
    row.client_supported_groups,
    row.supported_groups,
    row.client_groups,
    row.offered_groups,
    row.offered_key_exchange_groups,
    row.client_key_share_groups,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) {
      return parseOfferedKeyExchangeGroups(c);
    }
    if (Array.isArray(c)) {
      const parts = c
        .map((x) => (typeof x === "string" || typeof x === "number" ? String(x).trim() : ""))
        .filter(Boolean);
      if (parts.length) return parts;
    }
  }
  return undefined;
}

export function inferKeyExchangeFromTls12Cipher(
  cipher: string,
): string | undefined {
  const c = cipher.toUpperCase();
  if (c.includes("ECDHE_ECDSA") || c.includes("ECDHE-ECDSA")) return "ECDHE";
  if (c.includes("ECDHE_RSA") || c.includes("ECDHE-RSA")) return "ECDHE";
  if (c.includes("DHE_RSA") || c.includes("DHE-RSA")) return "DHE";
  if (c.includes("DHE_DSS") || c.includes("DHE-DSS")) return "DHE";
  if (c.startsWith("TLS_RSA_") || c.startsWith("RSA_WITH") || c.includes("TLS_RSA_WITH")) {
    return "RSA";
  }
  return undefined;
}

export function isTls13Version(version?: string): boolean {
  if (!version) return false;
  const v = version.toUpperCase().replace(/[\s._-]+/g, "");
  return (
    (v.includes("TLS") && v.includes("13") && !v.includes("12")) ||
    v === "0x0304" ||
    v === "TLS13" ||
    v === "TLSV13"
  );
}

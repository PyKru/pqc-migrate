/**
 * Optional pqcscan adapter — parse authorized scan JSON; do not reimplement scanning.
 * Public tool: https://github.com/anvilsecure/pqcutils (pqcscan)
 *
 * Live scans are never started unless the operator passes an explicit binary path
 * AND --authorize YES. Default path is parse-only.
 */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import type { DiscoveredDependency } from "../../../migration/discovery/types";

export interface PqcscanAdapterFinding {
  id: string;
  target: string;
  port?: number;
  scanType: "tls" | "ssh" | "unknown";
  algorithms: string[];
  pqcAlgorithms: string[];
  nonPqcAlgorithms: string[];
  supportsPqc: boolean | "unknown";
  scannedAt?: string;
  incomplete: boolean;
  unsupportedNotes: string[];
  sourceTool: "pqcscan";
  sourceToolVersion?: string;
  sourceReference: string;
  raw: Record<string, unknown>;
}

export interface PqcscanParseResult {
  ok: boolean;
  findings: PqcscanAdapterFinding[];
  errors: string[];
  warnings: string[];
  sourceTool: "pqcscan";
  sourceToolVersion?: string;
}

function asRecord(v: unknown): Record<string, unknown> | null {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    return v as Record<string, unknown>;
  }
  return null;
}

function stringField(obj: Record<string, unknown>, keys: string[]): string | undefined {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "string" && v) return v;
  }
  return undefined;
}

function numberField(obj: Record<string, unknown>, keys: string[]): number | undefined {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
  }
  return undefined;
}

function stringArray(obj: Record<string, unknown>, keys: string[]): string[] {
  for (const k of keys) {
    const v = obj[k];
    if (Array.isArray(v)) {
      return v.filter((x): x is string => typeof x === "string");
    }
    if (typeof v === "string" && v.includes(",")) {
      return v.split(",").map((s) => s.trim()).filter(Boolean);
    }
  }
  return [];
}

function detectScanType(obj: Record<string, unknown>, fallback?: string): "tls" | "ssh" | "unknown" {
  const t = (
    stringField(obj, ["scan_type", "scanType", "type", "protocol"]) ??
    fallback ??
    ""
  ).toLowerCase();
  if (t.includes("tls") || t.includes("https")) return "tls";
  if (t.includes("ssh")) return "ssh";
  if (obj.ssh_algorithms || obj.host_key_algorithms) return "ssh";
  if (obj.tls_groups || obj.cipher_suites || obj.groups) return "tls";
  return "unknown";
}

function normalizeHostEntry(
  entry: Record<string, unknown>,
  sourceReference: string,
  toolVersion?: string,
  defaultScanType?: string,
): PqcscanAdapterFinding {
  const unsupportedNotes: string[] = [];
  const target =
    stringField(entry, ["target", "host", "hostname", "address", "server"]) ??
    "unknown-target";
  const port = numberField(entry, ["port"]);
  const scanType = detectScanType(entry, defaultScanType);
  const pqcAlgorithms = stringArray(entry, [
    "pqc_algorithms",
    "pqcAlgorithms",
    "pq_algorithms",
    "supported_pqc",
    "pqc",
  ]);
  const nonPqcAlgorithms = stringArray(entry, [
    "non_pqc_algorithms",
    "nonPqcAlgorithms",
    "classical_algorithms",
    "non_pqc",
  ]);
  const algorithms = [
    ...new Set([
      ...pqcAlgorithms,
      ...nonPqcAlgorithms,
      ...stringArray(entry, ["algorithms", "supported_algorithms", "kex", "groups"]),
    ]),
  ];

  let incomplete = false;
  if (algorithms.length === 0) {
    incomplete = true;
    unsupportedNotes.push(
      "No algorithm arrays recognized in this record — fields preserved under raw",
    );
  }
  if (scanType === "unknown") {
    incomplete = true;
    unsupportedNotes.push("Could not determine tls vs ssh scan type");
  }

  let supportsPqc: boolean | "unknown" = "unknown";
  if (typeof entry.supports_pqc === "boolean") supportsPqc = entry.supports_pqc;
  else if (typeof entry.supportsPqc === "boolean") supportsPqc = entry.supportsPqc;
  else if (pqcAlgorithms.length > 0) supportsPqc = true;
  else if (algorithms.length > 0 && pqcAlgorithms.length === 0 && nonPqcAlgorithms.length > 0) {
    supportsPqc = false;
  }

  const scannedAt = stringField(entry, [
    "scanned_at",
    "scannedAt",
    "timestamp",
    "time",
  ]);

  const id = createHash("sha256")
    .update(`${target}:${port ?? ""}:${scanType}:${algorithms.join(",")}`)
    .digest("hex")
    .slice(0, 20);

  // Surface unknown keys so they are not silently discarded
  const known = new Set([
    "target",
    "host",
    "hostname",
    "address",
    "server",
    "port",
    "scan_type",
    "scanType",
    "type",
    "protocol",
    "pqc_algorithms",
    "pqcAlgorithms",
    "pq_algorithms",
    "supported_pqc",
    "pqc",
    "non_pqc_algorithms",
    "nonPqcAlgorithms",
    "classical_algorithms",
    "non_pqc",
    "algorithms",
    "supported_algorithms",
    "kex",
    "groups",
    "supports_pqc",
    "supportsPqc",
    "scanned_at",
    "scannedAt",
    "timestamp",
    "time",
    "ssh_algorithms",
    "host_key_algorithms",
    "tls_groups",
    "cipher_suites",
  ]);
  for (const key of Object.keys(entry)) {
    if (!known.has(key)) {
      unsupportedNotes.push(`Unmapped field retained in raw: ${key}`);
    }
  }

  return {
    id,
    target,
    port,
    scanType,
    algorithms,
    pqcAlgorithms,
    nonPqcAlgorithms,
    supportsPqc,
    scannedAt,
    incomplete,
    unsupportedNotes,
    sourceTool: "pqcscan",
    sourceToolVersion: toolVersion,
    sourceReference,
    raw: entry,
  };
}

function extractEntries(parsed: unknown): {
  entries: Record<string, unknown>[];
  toolVersion?: string;
  defaultScanType?: string;
  warnings: string[];
} {
  const warnings: string[] = [];
  if (Array.isArray(parsed)) {
    return {
      entries: parsed.map((x) => asRecord(x) ?? { value: x }),
      warnings,
    };
  }
  const root = asRecord(parsed);
  if (!root) {
    return { entries: [], warnings: ["Root JSON must be an object or array"] };
  }
  const toolVersion = stringField(root, [
    "version",
    "pqcscan_version",
    "tool_version",
    "toolVersion",
  ]);
  const defaultScanType = stringField(root, ["scan_type", "scanType", "type"]);
  const candidates = [
    root.results,
    root.scans,
    root.hosts,
    root.targets,
    root.data,
  ];
  for (const c of candidates) {
    if (Array.isArray(c)) {
      return {
        entries: c.map((x) => asRecord(x) ?? { value: x }),
        toolVersion,
        defaultScanType,
        warnings,
      };
    }
  }
  // Single-host document
  if (stringField(root, ["target", "host", "hostname"])) {
    return { entries: [root], toolVersion, defaultScanType, warnings };
  }
  warnings.push(
    "Unrecognized pqcscan JSON shape — expected array or {results|scans|hosts|targets}",
  );
  return { entries: [], toolVersion, defaultScanType, warnings };
}

/** Parse pqcscan JSON from disk (preferred, no network). */
export function parsePqcscanJsonFile(filePath: string): PqcscanParseResult {
  if (!existsSync(filePath)) {
    return {
      ok: false,
      findings: [],
      errors: [`File not found: ${filePath}`],
      warnings: [],
      sourceTool: "pqcscan",
    };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(readFileSync(filePath, "utf8"));
  } catch (e) {
    return {
      ok: false,
      findings: [],
      errors: [
        `Malformed JSON: ${e instanceof Error ? e.message : String(e)}`,
      ],
      warnings: [],
      sourceTool: "pqcscan",
    };
  }
  return parsePqcscanJson(parsed, filePath);
}

export function parsePqcscanJson(
  parsed: unknown,
  sourceReference = "inline",
): PqcscanParseResult {
  const { entries, toolVersion, defaultScanType, warnings } =
    extractEntries(parsed);
  if (entries.length === 0 && warnings.length) {
    return {
      ok: false,
      findings: [],
      errors: warnings,
      warnings: [],
      sourceTool: "pqcscan",
      sourceToolVersion: toolVersion,
    };
  }
  const findings = entries.map((e) =>
    normalizeHostEntry(e, sourceReference, toolVersion, defaultScanType),
  );
  return {
    ok: true,
    findings,
    errors: [],
    warnings: [
      ...warnings,
      ...findings
        .filter((f) => f.incomplete)
        .map((f) => `Incomplete finding for ${f.target}: ${f.unsupportedNotes.join("; ")}`),
    ],
    sourceTool: "pqcscan",
    sourceToolVersion: toolVersion,
  };
}

/** Map adapter findings into DiscoveredDependency rows (imported provenance). */
export function pqcscanFindingsToDependencies(
  findings: PqcscanAdapterFinding[],
): DiscoveredDependency[] {
  const now = new Date().toISOString();
  return findings.map((f) => {
    const algorithm =
      f.pqcAlgorithms[0] ??
      f.algorithms[0] ??
      (f.supportsPqc === false ? "classical-only" : "unknown");
    return {
      id: `pqcscan:${f.id}`,
      sourcePath: f.sourceReference,
      assetType: f.scanType === "ssh" ? "ssh-config" : "tls-config",
      algorithm,
      purpose: f.scanType === "ssh" ? "ssh" : "tls",
      system: f.target,
      location: f.port ? `${f.target}:${f.port}` : f.target,
      provider: "pqcscan",
      dataSensitivity: "medium",
      dependencies: [],
      migrationPriority: f.supportsPqc === true ? 40 : f.supportsPqc === false ? 80 : 60,
      compatibilityNotes: f.pqcAlgorithms.length
        ? `PQC advertised: ${f.pqcAlgorithms.join(", ")}`
        : f.incomplete
          ? "Incomplete pqcscan record"
          : "No PQC algorithms listed",
      integrationRisks: f.unsupportedNotes,
      assessedAt: f.scannedAt ?? now,
      inferred: true,
      confidence: f.incomplete ? "unverified" : "confirmed",
      evidenceReference: `pqcscan:${f.sourceReference}#${f.id}`,
      assessmentStatus: "assessed",
      readOnly: true,
    };
  });
}

export interface PqcscanInvokeOptions {
  binaryPath: string;
  args: string[];
  authorize: boolean;
}

/**
 * Optionally invoke pqcscan. Requires authorize=true. Never used by default CLI paths.
 * Fail-safe when binary missing.
 */
export function invokePqcscanAuthorized(
  options: PqcscanInvokeOptions,
): { ok: boolean; stdout: string; stderr: string; error?: string } {
  if (!options.authorize) {
    return {
      ok: false,
      stdout: "",
      stderr: "",
      error: "Refused: pqcscan invoke requires authorize=true",
    };
  }
  if (!options.binaryPath || !existsSync(options.binaryPath)) {
    return {
      ok: false,
      stdout: "",
      stderr: "",
      error: `pqcscan binary not available at ${options.binaryPath || "(empty)"}`,
    };
  }
  const r = spawnSync(options.binaryPath, options.args, {
    encoding: "utf8",
    timeout: 120_000,
  });
  if (r.error) {
    return {
      ok: false,
      stdout: r.stdout ?? "",
      stderr: r.stderr ?? "",
      error: r.error.message,
    };
  }
  return {
    ok: r.status === 0,
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
    error: r.status === 0 ? undefined : `exit ${r.status}`,
  };
}

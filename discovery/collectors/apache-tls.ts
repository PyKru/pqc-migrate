/**
 * Model B collector — Apache/httpd TLS terminator **configuration**.
 *
 * CRI-DISCOVERY-APACHE-TLS-01 (K3-04) vertical. Parses local Apache/`httpd`
 * config files for declared SSL directives and certificate/key **path refs**.
 * Bounded Include/IncludeOptional resolution only. Does **not**:
 * - open certificate or private-key paths (no cert-or-key metadata observed)
 * - claim runtime use or negotiated handshake crypto
 * - evaluate shell/env unbounded Include paths
 * - call Kubernetes / cloud APIs
 * - claim SoftHSM or hardware HSM
 * - merge Model A/B inventories (ADR 0002)
 * - reopen CL-06
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { calibrateConfidence, confidenceNotes } from "../confidence";
import { fingerprintBytes } from "../identity";
import { DiscoveryFsError, readFileNoFollow } from "../safe-fs";
import { assertPathInScope } from "../scope";
import { withApacheTlsProvenanceOverlay } from "../apache-tls-provenance";
import type {
  DiscoveryEvidence,
  DiscoveryObservation,
  DiscoveryScope,
} from "../types";
import {
  COLLECTOR_VERSION,
  type CollectorContext,
  type CollectorResult,
  type DiscoveryCollector,
} from "./contract";
import {
  assertTlsDeclaredHonesty,
  tlsDeclaredHonestyMetadata,
  tlsDeclaredHonestyNotes,
} from "./tls-declared-honesty";

const CONFIG_EXT = new Set([".conf"]);

const MAX_INCLUDE_DEPTH = 8;
const MAX_INCLUDE_FILES = 64;
const MAX_GLOB_MATCHES = 32;

/**
 * Match a basename glob (`*` / `?` only; other chars literal). Avoids
 * `new RegExp(globBase)` (Semgrep detect-non-literal-regexp).
 */
function matchBasenameGlob(name: string, globBase: string): boolean {
  const n = name.toLowerCase();
  const g = globBase.toLowerCase();
  let ni = 0;
  let gi = 0;
  let starNi = -1;
  let starGi = -1;
  while (ni < n.length) {
    if (gi < g.length && (g[gi] === "?" || g[gi] === n[ni])) {
      ni += 1;
      gi += 1;
    } else if (gi < g.length && g[gi] === "*") {
      starGi = gi;
      gi += 1;
      starNi = ni;
    } else if (starGi >= 0) {
      gi = starGi + 1;
      starNi += 1;
      ni = starNi;
    } else {
      return false;
    }
  }
  while (gi < g.length && g[gi] === "*") gi += 1;
  return gi === g.length;
}

const SSL_MARKER =
  /\bSSLEngine\b|\bSSLProtocol\b|\bSSLCipherSuite\b|\bSSLHonorCipherOrder\b|\bSSLCompression\b|\bSSLCertificateFile\b|\bSSLCertificateKeyFile\b|\bSSLCertificateChainFile\b|\bSSLCACertificateFile\b|\bSSLCACertificatePath\b|\bSSLVerifyClient\b|\bSSLVerifyDepth\b|\bSSLSessionTickets\b/i;

const SHELL_ENV_UNSAFE = /[`$]|\$\(|\$\{|\|/;

export type ApacheTlsExtract = {
  flavor: "httpd";
  sslEngine?: string;
  declaredTlsProtocols: string[];
  declaredCipherSuites: string[];
  sslHonorCipherOrder?: string;
  sslCompression?: string;
  declaredCertificatePathRefs: string[];
  declaredPrivateKeyPathRefs: string[];
  declaredCertificateChainPathRefs: string[];
  declaredCaCertificatePathRefs: string[];
  sslVerifyClient?: string;
  sslVerifyDepth?: string;
  sslSessionTickets?: string;
  includedFiles: string[];
  notes: string[];
};

export type ApacheTlsParseFailure = {
  code: string;
  message: string;
};

function uniquePreserve(values: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const v of values) {
    const t = v.trim();
    if (!t || seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return out;
}

function stripComment(line: string): string {
  // Apache: # starts a comment unless escaped; keep simple — strip unescaped #
  const idx = line.indexOf("#");
  if (idx < 0) return line.trim();
  return line.slice(0, idx).trim();
}

function isUnsafeIncludePath(raw: string): boolean {
  if (!raw || SHELL_ENV_UNSAFE.test(raw)) return true;
  if (raw.includes("\0")) return true;
  return false;
}

async function walkApacheCandidates(
  root: string,
  maxDepth: number,
  maxFiles: number,
): Promise<string[]> {
  const out: string[] = [];
  async function walk(dir: string, depth: number) {
    if (out.length >= maxFiles || depth > maxDepth) return;
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (out.length >= maxFiles) return;
      if (e.name === "node_modules" || e.name === ".git" || e.name === "private")
        continue;
      const full = path.join(dir, e.name);
      try {
        const st = await fs.lstat(full);
        if (st.isSymbolicLink()) continue;
        if (st.isDirectory()) await walk(full, depth + 1);
        else if (st.isFile()) {
          const lower = e.name.toLowerCase();
          const ext = path.extname(lower);
          const parts = full.split(path.sep).map((p) => p.toLowerCase());
          const underApache = parts.some(
            (p) =>
              p === "apache" ||
              p === "apache2" ||
              p === "httpd" ||
              p === "tls" ||
              p === "apache-tls",
          );
          if (
            CONFIG_EXT.has(ext) ||
            lower === "httpd.conf" ||
            lower === "apache2.conf" ||
            lower === "ssl.conf" ||
            underApache
          ) {
            out.push(full);
          }
        }
      } catch {
        /* skip */
      }
    }
  }
  await walk(root, 0);
  return out;
}

function emptyExtract(): ApacheTlsExtract {
  return {
    flavor: "httpd",
    declaredTlsProtocols: [],
    declaredCipherSuites: [],
    declaredCertificatePathRefs: [],
    declaredPrivateKeyPathRefs: [],
    declaredCertificateChainPathRefs: [],
    declaredCaCertificatePathRefs: [],
    includedFiles: [],
    notes: [],
  };
}

function mergeExtract(into: ApacheTlsExtract, from: ApacheTlsExtract): void {
  if (from.sslEngine !== undefined) {
    if (into.sslEngine !== undefined && into.sslEngine !== from.sslEngine) {
      into.notes.push(
        `sslEngineConflict: prior=${into.sslEngine} later=${from.sslEngine}`,
      );
    }
    into.sslEngine = from.sslEngine;
  }
  into.declaredTlsProtocols = uniquePreserve([
    ...into.declaredTlsProtocols,
    ...from.declaredTlsProtocols,
  ]);
  into.declaredCipherSuites = uniquePreserve([
    ...into.declaredCipherSuites,
    ...from.declaredCipherSuites,
  ]);
  if (from.sslHonorCipherOrder !== undefined) {
    into.sslHonorCipherOrder = from.sslHonorCipherOrder;
  }
  if (from.sslCompression !== undefined) {
    into.sslCompression = from.sslCompression;
  }
  into.declaredCertificatePathRefs = uniquePreserve([
    ...into.declaredCertificatePathRefs,
    ...from.declaredCertificatePathRefs,
  ]);
  into.declaredPrivateKeyPathRefs = uniquePreserve([
    ...into.declaredPrivateKeyPathRefs,
    ...from.declaredPrivateKeyPathRefs,
  ]);
  into.declaredCertificateChainPathRefs = uniquePreserve([
    ...into.declaredCertificateChainPathRefs,
    ...from.declaredCertificateChainPathRefs,
  ]);
  into.declaredCaCertificatePathRefs = uniquePreserve([
    ...into.declaredCaCertificatePathRefs,
    ...from.declaredCaCertificatePathRefs,
  ]);
  if (from.sslVerifyClient !== undefined) {
    into.sslVerifyClient = from.sslVerifyClient;
  }
  if (from.sslVerifyDepth !== undefined) {
    into.sslVerifyDepth = from.sslVerifyDepth;
  }
  if (from.sslSessionTickets !== undefined) {
    into.sslSessionTickets = from.sslSessionTickets;
  }
  into.includedFiles = uniquePreserve([
    ...into.includedFiles,
    ...from.includedFiles,
  ]);
  into.notes.push(...from.notes);
}

/** Extract supported SSL directives from a single config text body. */
export function extractApacheSslDirectives(text: string): ApacheTlsExtract | null {
  // Include-only entry files are valid — SSL may live entirely in includes.
  if (!SSL_MARKER.test(text) && !/\bInclude(Optional)?\b/i.test(text)) {
    return null;
  }

  const out = emptyExtract();
  const includeLines: Array<{ optional: boolean; pattern: string }> = [];

  for (const rawLine of text.split(/\r?\n/)) {
    const line = stripComment(rawLine);
    if (!line) continue;

    const include = line.match(/^Include(Optional)?\s+(\S+)\s*$/i);
    if (include) {
      includeLines.push({
        optional: Boolean(include[1]),
        pattern: include[2]!,
      });
      continue;
    }

    const engine = line.match(/^SSLEngine\s+(\S+)\s*$/i);
    if (engine) {
      out.sslEngine = engine[1]!.toLowerCase();
      continue;
    }

    const proto = line.match(/^SSLProtocol\s+(.+?)\s*$/i);
    if (proto) {
      out.declaredTlsProtocols.push(
        ...proto[1]!.split(/\s+/).map((p) => p.trim()).filter(Boolean),
      );
      continue;
    }

    const cipher = line.match(/^SSLCipherSuite\s+(.+?)\s*$/i);
    if (cipher) {
      out.declaredCipherSuites.push(
        ...cipher[1]!
          .split(":")
          .map((c) => c.trim())
          .filter(Boolean),
      );
      continue;
    }

    const honor = line.match(/^SSLHonorCipherOrder\s+(\S+)\s*$/i);
    if (honor) {
      out.sslHonorCipherOrder = honor[1]!.toLowerCase();
      continue;
    }

    const compression = line.match(/^SSLCompression\s+(\S+)\s*$/i);
    if (compression) {
      out.sslCompression = compression[1]!.toLowerCase();
      continue;
    }

    const cert = line.match(/^SSLCertificateFile\s+(\S+)\s*$/i);
    if (cert) {
      out.declaredCertificatePathRefs.push(cert[1]!);
      continue;
    }

    const key = line.match(/^SSLCertificateKeyFile\s+(\S+)\s*$/i);
    if (key) {
      out.declaredPrivateKeyPathRefs.push(key[1]!);
      continue;
    }

    const chain = line.match(/^SSLCertificateChainFile\s+(\S+)\s*$/i);
    if (chain) {
      out.declaredCertificateChainPathRefs.push(chain[1]!);
      continue;
    }

    const caFile = line.match(/^SSLCACertificateFile\s+(\S+)\s*$/i);
    if (caFile) {
      out.declaredCaCertificatePathRefs.push(caFile[1]!);
      continue;
    }

    const caPath = line.match(/^SSLCACertificatePath\s+(\S+)\s*$/i);
    if (caPath) {
      out.declaredCaCertificatePathRefs.push(caPath[1]!);
      continue;
    }

    const verifyClient = line.match(/^SSLVerifyClient\s+(\S+)\s*$/i);
    if (verifyClient) {
      out.sslVerifyClient = verifyClient[1]!.toLowerCase();
      continue;
    }

    const verifyDepth = line.match(/^SSLVerifyDepth\s+(\S+)\s*$/i);
    if (verifyDepth) {
      out.sslVerifyDepth = verifyDepth[1]!;
      continue;
    }

    const tickets = line.match(/^SSLSessionTickets\s+(\S+)\s*$/i);
    if (tickets) {
      out.sslSessionTickets = tickets[1]!.toLowerCase();
      continue;
    }
  }

  // Stash include intents on notes for the resolver (structured via return).
  for (const inc of includeLines) {
    out.notes.push(
      `includeIntent:${inc.optional ? "optional" : "required"}:${inc.pattern}`,
    );
  }

  const hasSignal =
    out.sslEngine !== undefined ||
    out.declaredTlsProtocols.length > 0 ||
    out.declaredCipherSuites.length > 0 ||
    out.declaredCertificatePathRefs.length > 0 ||
    out.declaredPrivateKeyPathRefs.length > 0 ||
    out.declaredCertificateChainPathRefs.length > 0 ||
    out.declaredCaCertificatePathRefs.length > 0 ||
    out.sslHonorCipherOrder !== undefined ||
    out.sslCompression !== undefined ||
    out.sslVerifyClient !== undefined ||
    out.sslVerifyDepth !== undefined ||
    out.sslSessionTickets !== undefined ||
    includeLines.length > 0;

  if (!hasSignal) return null;

  // Attach include intents as a non-enumerable-ish companion via notes only;
  // resolver re-parses includeIntent lines.
  return out;
}

function parseIncludeIntents(
  extract: ApacheTlsExtract,
): Array<{ optional: boolean; pattern: string }> {
  const out: Array<{ optional: boolean; pattern: string }> = [];
  const keptNotes: string[] = [];
  for (const n of extract.notes) {
    const m = n.match(/^includeIntent:(optional|required):(.+)$/);
    if (m) {
      out.push({ optional: m[1] === "optional", pattern: m[2]! });
    } else {
      keptNotes.push(n);
    }
  }
  extract.notes = keptNotes;
  return out;
}

function hasSslSignal(extract: ApacheTlsExtract): boolean {
  return (
    extract.sslEngine !== undefined ||
    extract.declaredTlsProtocols.length > 0 ||
    extract.declaredCipherSuites.length > 0 ||
    extract.declaredCertificatePathRefs.length > 0 ||
    extract.declaredPrivateKeyPathRefs.length > 0 ||
    extract.declaredCertificateChainPathRefs.length > 0 ||
    extract.declaredCaCertificatePathRefs.length > 0 ||
    extract.sslHonorCipherOrder !== undefined ||
    extract.sslCompression !== undefined ||
    extract.sslVerifyClient !== undefined ||
    extract.sslVerifyDepth !== undefined ||
    extract.sslSessionTickets !== undefined
  );
}

async function expandIncludePattern(
  baseDir: string,
  pattern: string,
  scope: DiscoveryScope,
): Promise<{ files: string[]; refused?: ApacheTlsParseFailure }> {
  if (isUnsafeIncludePath(pattern)) {
    return {
      files: [],
      refused: {
        code: "INCLUDE_REFUSED",
        message: `refused shell/env or unsafe Include path: ${pattern}`,
      },
    };
  }

  const resolved = path.resolve(baseDir, pattern);
  const hasGlob = /[*?]/.test(path.basename(pattern));

  if (hasGlob) {
    const dir = path.dirname(resolved);
    const globBase = path.basename(pattern);
    try {
      assertPathInScope(scope, dir);
    } catch (err) {
      return {
        files: [],
        refused: {
          code: "INCLUDE_REFUSED",
          message:
            err instanceof Error
              ? err.message
              : `Include glob directory out of scope: ${dir}`,
        },
      };
    }
    let entries: string[];
    try {
      const st = await fs.lstat(dir);
      if (st.isSymbolicLink() || !st.isDirectory()) {
        return {
          files: [],
          refused: {
            code: "INCLUDE_REFUSED",
            message: `Include glob directory not a real directory: ${dir}`,
          },
        };
      }
      entries = await fs.readdir(dir);
    } catch {
      return { files: [] };
    }
    const matched: string[] = [];
    for (const name of entries.sort()) {
      if (!matchBasenameGlob(name, globBase)) continue;
      const full = path.join(dir, name);
      try {
        const st = await fs.lstat(full);
        if (st.isSymbolicLink() || !st.isFile()) continue;
        assertPathInScope(scope, full);
        matched.push(full);
        if (matched.length >= MAX_GLOB_MATCHES) break;
      } catch {
        /* skip */
      }
    }
    return { files: matched };
  }

  try {
    assertPathInScope(scope, resolved);
  } catch (err) {
    return {
      files: [],
      refused: {
        code: "INCLUDE_REFUSED",
        message:
          err instanceof Error
            ? err.message
            : `Include path out of scope: ${resolved}`,
      },
    };
  }

  try {
    const st = await fs.lstat(resolved);
    if (st.isSymbolicLink()) {
      return {
        files: [],
        refused: {
          code: "INCLUDE_REFUSED",
          message: `refused symlink Include target: ${resolved}`,
        },
      };
    }
    if (!st.isFile()) {
      return {
        files: [],
        refused: {
          code: "INCLUDE_REFUSED",
          message: `Include target is not a regular file: ${resolved}`,
        },
      };
    }
  } catch {
    return { files: [] };
  }

  return { files: [resolved] };
}

/**
 * Resolve entry file + bounded Include graph into a merged extract.
 * Exported for unit tests.
 */
export async function resolveApacheTlsConfig(
  entryPath: string,
  entryText: string,
  ctx: CollectorContext,
): Promise<{ extract: ApacheTlsExtract | null; failures: ApacheTlsParseFailure[] }> {
  const failures: ApacheTlsParseFailure[] = [];
  const visited = new Set<string>();
  let filesOpened = 0;

  const merged = emptyExtract();

  async function visit(
    filePath: string,
    text: string,
    depth: number,
  ): Promise<void> {
    const norm = path.resolve(filePath);
    if (visited.has(norm)) return;
    visited.add(norm);
    filesOpened++;

    const local = extractApacheSslDirectives(text);
    if (!local) return;

    const intents = parseIncludeIntents(local);
    mergeExtract(merged, local);

    for (const intent of intents) {
      if (depth >= MAX_INCLUDE_DEPTH || filesOpened >= MAX_INCLUDE_FILES) {
        failures.push({
          code: "INCLUDE_BUDGET",
          message: `Include budget exceeded at ${filePath}`,
        });
        return;
      }

      const expanded = await expandIncludePattern(
        path.dirname(filePath),
        intent.pattern,
        ctx.scope,
      );
      if (expanded.refused) {
        failures.push(expanded.refused);
        continue;
      }
      if (expanded.files.length === 0) {
        if (!intent.optional) {
          failures.push({
            code: "INCLUDE_MISSING",
            message: `required Include target missing: ${intent.pattern}`,
          });
        }
        continue;
      }

      for (const incPath of expanded.files) {
        if (depth + 1 > MAX_INCLUDE_DEPTH || filesOpened >= MAX_INCLUDE_FILES) {
          failures.push({
            code: "INCLUDE_BUDGET",
            message: `Include budget exceeded before ${incPath}`,
          });
          return;
        }
        try {
          assertPathInScope(ctx.scope, incPath);
          const bytes = (await readFileNoFollow(incPath, {
            maxBytes: ctx.scope.maxFileBytes,
          })) as Buffer;
          const incText = bytes.toString("utf8");
          if (/BEGIN ([A-Z0-9]+ )?PRIVATE KEY/.test(incText)) {
            failures.push({
              code: "PRIVATE_KEY_REFUSED",
              message: `refused Include target containing private-key PEM: ${incPath}`,
            });
            continue;
          }
          merged.includedFiles = uniquePreserve([
            ...merged.includedFiles,
            incPath,
          ]);
          await visit(incPath, incText, depth + 1);
        } catch (err) {
          if (
            err instanceof DiscoveryFsError &&
            err.code === "FILE_TOO_LARGE"
          ) {
            failures.push({
              code: "FILE_TOO_LARGE",
              message: `skipped oversized Include target: ${incPath}`,
            });
            continue;
          }
          failures.push({
            code: "INCLUDE_REFUSED",
            message:
              err instanceof Error
                ? err.message
                : `failed reading Include: ${incPath}`,
          });
        }
      }
    }
  }

  await visit(entryPath, entryText, 0);

  if (!hasSslSignal(merged)) {
    return { extract: null, failures };
  }

  merged.declaredTlsProtocols = uniquePreserve(merged.declaredTlsProtocols);
  merged.declaredCipherSuites = uniquePreserve(merged.declaredCipherSuites);
  merged.declaredCertificatePathRefs = uniquePreserve(
    merged.declaredCertificatePathRefs,
  );
  merged.declaredPrivateKeyPathRefs = uniquePreserve(
    merged.declaredPrivateKeyPathRefs,
  );
  merged.declaredCertificateChainPathRefs = uniquePreserve(
    merged.declaredCertificateChainPathRefs,
  );
  merged.declaredCaCertificatePathRefs = uniquePreserve(
    merged.declaredCaCertificatePathRefs,
  );

  return { extract: merged, failures };
}

function toObservation(
  sourcePath: string,
  fileBytes: Buffer,
  extracted: ApacheTlsExtract,
  ctx: CollectorContext,
): DiscoveryObservation {
  const contentFingerprint = fingerprintBytes(fileBytes);
  const observationId = fingerprintBytes(
    `apache-tls|${contentFingerprint}|${sourcePath}`,
  ).slice(0, 32);
  const algorithm = extracted.declaredTlsProtocols[0] ?? "apache-tls";
  const cal = calibrateConfidence({
    collectorId: "apache-tls",
    observationKind: "PARSED_FROM_CONFIGURATION",
    method: "apache-httpd-ssl-config-parse",
  });

  const baseEvidence: DiscoveryEvidence = {
    collectorId: "apache-tls",
    collectorVersion: COLLECTOR_VERSION,
    runId: ctx.runId,
    observedAt: ctx.nowIso,
    scopeId: ctx.scope.scopeId,
    method: "apache-httpd-ssl-config-parse",
    observationKind: "PARSED_FROM_CONFIGURATION",
    sourceReference: sourcePath,
    contentFingerprint,
    confidence: cal.confidence,
    confidenceBand: cal.band,
    confidenceBasis: cal.basis,
    notes: [
      ...confidenceNotes(cal),
      ...tlsDeclaredHonestyNotes("apache-tls"),
      "Apache/httpd SSL configuration declared in filesystem config (artifact parsed as config text)",
      "Not certificate or private-key metadata observation — path refs are not opened",
      "Not runtime use observed — config file presence ≠ loaded httpd process state",
      "Not negotiated crypto observed — declared ciphers/protocols ≠ handshake result",
      `apacheTlsFlavor=${extracted.flavor}`,
      extracted.sslEngine !== undefined
        ? `sslEngine=${extracted.sslEngine}`
        : "sslEngine=none",
      extracted.declaredTlsProtocols.length
        ? `declaredTlsProtocols=${extracted.declaredTlsProtocols.join(",")}`
        : "declaredTlsProtocols=none",
      extracted.declaredCipherSuites.length
        ? `declaredCipherSuites=${extracted.declaredCipherSuites.join(",")}`
        : "declaredCipherSuites=none",
      extracted.declaredCertificatePathRefs.length
        ? `declaredCertificatePathRefs=${extracted.declaredCertificatePathRefs.join(",")}`
        : "declaredCertificatePathRefs=none",
      extracted.declaredPrivateKeyPathRefs.length
        ? `declaredPrivateKeyPathRefs=${extracted.declaredPrivateKeyPathRefs.join(",")} (paths only; never opened)`
        : "declaredPrivateKeyPathRefs=none",
      extracted.declaredCertificateChainPathRefs.length
        ? `declaredCertificateChainPathRefs=${extracted.declaredCertificateChainPathRefs.join(",")}`
        : "declaredCertificateChainPathRefs=none",
      extracted.declaredCaCertificatePathRefs.length
        ? `declaredCaCertificatePathRefs=${extracted.declaredCaCertificatePathRefs.join(",")}`
        : "declaredCaCertificatePathRefs=none",
      extracted.sslHonorCipherOrder !== undefined
        ? `sslHonorCipherOrder=${extracted.sslHonorCipherOrder}`
        : "sslHonorCipherOrder=none",
      extracted.sslCompression !== undefined
        ? `sslCompression=${extracted.sslCompression}`
        : "sslCompression=none",
      extracted.sslVerifyClient !== undefined
        ? `sslVerifyClient=${extracted.sslVerifyClient}`
        : "sslVerifyClient=none",
      extracted.sslVerifyDepth !== undefined
        ? `sslVerifyDepth=${extracted.sslVerifyDepth}`
        : "sslVerifyDepth=none",
      extracted.sslSessionTickets !== undefined
        ? `sslSessionTickets=${extracted.sslSessionTickets}`
        : "sslSessionTickets=none",
      extracted.includedFiles.length
        ? `includedFiles=${extracted.includedFiles.join(",")}`
        : "includedFiles=none",
      ...extracted.notes,
      "Absence of a directive is not proof of absence of that crypto elsewhere",
    ],
  };
  const evidence = withApacheTlsProvenanceOverlay(baseEvidence, observationId);

  const draft = applyClassification({
    assetType: "configuration" as const,
    algorithm,
    algorithmFamily: familyOf(algorithm),
    roles: ["tls"] as const,
    sourceLocation: sourcePath,
    discoverySources: ["apache-tls"],
    observationKind: "PARSED_FROM_CONFIGURATION" as const,
    quantumClassification: "UNKNOWN" as const,
    migrationPriority: 0,
    classificationReasons: [] as string[],
    evidence: [evidence],
    metadata: {
      collectionProfile: "filesystem_apache_tls",
      apacheTlsFlavor: extracted.flavor,
      algorithmMeaning: "apache-httpd-ssl-config-declared",
      sslEngine: extracted.sslEngine ?? "",
      declaredTlsProtocols: extracted.declaredTlsProtocols.join(","),
      declaredCipherSuites: extracted.declaredCipherSuites.join(","),
      declaredCertificatePathRefs:
        extracted.declaredCertificatePathRefs.join(","),
      declaredPrivateKeyPathRefs: extracted.declaredPrivateKeyPathRefs.join(","),
      declaredCertificateChainPathRefs:
        extracted.declaredCertificateChainPathRefs.join(","),
      declaredCaCertificatePathRefs:
        extracted.declaredCaCertificatePathRefs.join(","),
      sslHonorCipherOrder: extracted.sslHonorCipherOrder ?? "",
      sslCompression: extracted.sslCompression ?? "",
      sslVerifyClient: extracted.sslVerifyClient ?? "",
      sslVerifyDepth: extracted.sslVerifyDepth ?? "",
      sslSessionTickets: extracted.sslSessionTickets ?? "",
      includedFiles: extracted.includedFiles.join(","),
      ...tlsDeclaredHonestyMetadata(),
    },
  });

  const asset = {
    ...draft,
    roles: [...draft.roles],
    evidence: draft.evidence as DiscoveryEvidence[],
    classificationReasons: [...draft.classificationReasons],
    discoverySources: [...draft.discoverySources],
  };
  assertTlsDeclaredHonesty({
    collectorId: "apache-tls",
    discoverySources: asset.discoverySources,
    observationKind: asset.observationKind,
    metadata: asset.metadata,
    notes: asset.evidence.flatMap((e) => e.notes ?? []),
  });

  return {
    observationId,
    provisionalId: observationId.slice(0, 16),
    asset,
  };
}

export const apacheTlsCollector: DiscoveryCollector = {
  id: "apache-tls",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];
    let candidates = 0;

    for (const root of ctx.scope.filesystemRoots) {
      const files = await walkApacheCandidates(
        root,
        ctx.scope.maxDepth,
        ctx.scope.maxFiles,
      );
      for (const file of files) {
        candidates++;
        try {
          assertPathInScope(ctx.scope, file);
          let text: string;
          let fileBytes: Buffer;
          try {
            fileBytes = (await readFileNoFollow(file, {
              maxBytes: ctx.scope.maxFileBytes,
            })) as Buffer;
            text = fileBytes.toString("utf8");
          } catch (err) {
            if (
              err instanceof DiscoveryFsError &&
              (err.code === "FILE_TOO_LARGE" || err.code === "SYMLINK_REFUSED")
            ) {
              if (err.code === "FILE_TOO_LARGE") {
                failures.push({
                  collectorId: "apache-tls",
                  status: "partial",
                  code: "FILE_TOO_LARGE",
                  message: "skipped oversized Apache TLS config candidate",
                  retriable: false,
                });
              }
              continue;
            }
            throw err;
          }

          if (/BEGIN ([A-Z0-9]+ )?PRIVATE KEY/.test(text)) {
            failures.push({
              collectorId: "apache-tls",
              status: "partial",
              code: "PRIVATE_KEY_REFUSED",
              message: "refused config candidate containing private-key PEM",
              retriable: false,
            });
            continue;
          }

          if (text.trim().length === 0) {
            failures.push({
              collectorId: "apache-tls",
              status: "partial",
              code: "MALFORMED_CONFIG",
              message: `empty Apache TLS config candidate: ${file}`,
              retriable: false,
            });
            continue;
          }

          // Skip files with no Apache SSL markers (and no Include that might).
          if (!SSL_MARKER.test(text) && !/\bInclude(Optional)?\b/i.test(text)) {
            continue;
          }

          const { extract, failures: resolveFailures } =
            await resolveApacheTlsConfig(file, text, ctx);
          for (const f of resolveFailures) {
            failures.push({
              collectorId: "apache-tls",
              status: "partial",
              code: f.code,
              message: f.message,
              retriable: false,
            });
          }

          if (!extract) {
            continue;
          }

          observations.push(toObservation(file, fileBytes, extract, ctx));
        } catch (err) {
          failures.push({
            collectorId: "apache-tls",
            status: "partial",
            code: "PARSE_OR_SCOPE",
            message: err instanceof Error ? err.message : String(err),
            retriable: false,
          });
        }
      }
    }

    if (candidates === 0 && ctx.scope.filesystemRoots.length > 0) {
      failures.push({
        collectorId: "apache-tls",
        status: "ok",
        code: "NO_FILES",
        message: "no Apache/httpd TLS config candidates under scope",
        retriable: false,
      });
    }

    return { collectorId: "apache-tls", observations, failures };
  },
};

/**
 * Model B collector — TLS terminator **configuration** filesystem manifests.
 *
 * CRI-COLLECT-03 vertical. Parses local nginx / HAProxy config files for
 * declared TLS protocols, cipher lists, and certificate/key **path refs**.
 * Does **not**:
 * - open certificate or private-key paths (no cert-or-key metadata observed)
 * - claim runtime use or negotiated handshake crypto
 * - call Kubernetes / cloud APIs
 * - claim SoftHSM or hardware HSM
 * - merge Model A/B inventories (ADR 0002)
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { calibrateConfidence, confidenceNotes } from "../confidence";
import { fingerprintBytes } from "../identity";
import { DiscoveryFsError, readFileNoFollow } from "../safe-fs";
import { assertPathInScope } from "../scope";
import { withTlsConfigProvenanceOverlay } from "../tls-config-provenance";
import type { DiscoveryEvidence, DiscoveryObservation } from "../types";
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

const CONFIG_EXT = new Set([".conf", ".cfg"]);

export type TlsConfigFlavor = "nginx" | "haproxy" | "mixed";

export type TlsConfigExtract = {
  flavor: TlsConfigFlavor;
  declaredTlsProtocols: string[];
  declaredCipherSuites: string[];
  declaredCertificatePathRefs: string[];
  declaredPrivateKeyPathRefs: string[];
};

const TLS_MARKER =
  /\bssl_protocols\b|\bssl_certificate\b|\bssl_ciphers(?:uites)?\b|\bssl-default-bind-|\bbind\b[^\n]*\bssl\b|\bcrt\s+\S+/i;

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

async function walkTlsConfigCandidates(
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
          const underTls = full.split(path.sep).some((p) => p.toLowerCase() === "tls");
          if (
            CONFIG_EXT.has(ext) ||
            lower === "nginx.conf" ||
            lower === "haproxy.cfg" ||
            underTls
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

/** Extract declared TLS terminator settings without following path refs. */
export function extractTlsTerminatorConfig(text: string): TlsConfigExtract | null {
  if (!TLS_MARKER.test(text)) return null;

  const protocols: string[] = [];
  const ciphers: string[] = [];
  const certRefs: string[] = [];
  const keyRefs: string[] = [];
  let nginx = false;
  let haproxy = false;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;

    const proto = line.match(/^ssl_protocols\s+(.+?);?\s*$/i);
    if (proto) {
      nginx = true;
      protocols.push(...proto[1]!.split(/\s+/).map((p) => p.replace(/;$/, "")));
      continue;
    }

    const cipher = line.match(/^ssl_ciphers(?:uites)?\s+(.+?);?\s*$/i);
    if (cipher) {
      nginx = true;
      ciphers.push(
        ...cipher[1]!
          .replace(/;$/, "")
          .split(":")
          .map((c) => c.trim())
          .filter(Boolean),
      );
      continue;
    }

    const cert = line.match(/^ssl_certificate\s+(\S+?);?\s*$/i);
    if (cert) {
      nginx = true;
      certRefs.push(cert[1]!.replace(/;$/, ""));
      continue;
    }

    const key = line.match(/^ssl_certificate_key\s+(\S+?);?\s*$/i);
    if (key) {
      nginx = true;
      keyRefs.push(key[1]!.replace(/;$/, ""));
      continue;
    }

    const bindOpts = line.match(/^ssl-default-bind-options\s+(.+)$/i);
    if (bindOpts) {
      haproxy = true;
      const tokens = bindOpts[1]!.split(/\s+/);
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i]!;
        if (/^TLSv[\d.]+$/i.test(t)) protocols.push(t);
        if (t.toLowerCase() === "ssl-min-ver" && tokens[i + 1]) {
          protocols.push(tokens[i + 1]!);
          i++;
        }
        if (t.toLowerCase() === "no-sslv3") protocols.push("no-SSLv3");
      }
      continue;
    }

    const minVer = line.match(/\bssl-min-ver\s+(TLSv[\d.]+)/i);
    if (minVer) {
      haproxy = true;
      protocols.push(minVer[1]!);
    }

    const bindCiphers = line.match(
      /^ssl-default-bind-ciphers(?:uites)?\s+(\S+)/i,
    );
    if (bindCiphers) {
      haproxy = true;
      ciphers.push(
        ...bindCiphers[1]!
          .split(":")
          .map((c) => c.trim())
          .filter(Boolean),
      );
      continue;
    }

    if (/\bbind\b/i.test(line) && /\bssl\b/i.test(line)) {
      haproxy = true;
      const crt = line.match(/\bcrt\s+(\S+)/i);
      if (crt) certRefs.push(crt[1]!);
    }
  }

  const declaredTlsProtocols = uniquePreserve(protocols);
  const declaredCipherSuites = uniquePreserve(ciphers);
  const declaredCertificatePathRefs = uniquePreserve(certRefs);
  const declaredPrivateKeyPathRefs = uniquePreserve(keyRefs);

  if (
    declaredTlsProtocols.length === 0 &&
    declaredCipherSuites.length === 0 &&
    declaredCertificatePathRefs.length === 0 &&
    declaredPrivateKeyPathRefs.length === 0
  ) {
    return null;
  }

  const flavor: TlsConfigFlavor =
    nginx && haproxy ? "mixed" : nginx ? "nginx" : "haproxy";

  return {
    flavor,
    declaredTlsProtocols,
    declaredCipherSuites,
    declaredCertificatePathRefs,
    declaredPrivateKeyPathRefs,
  };
}

function toObservation(
  sourcePath: string,
  fileBytes: Buffer,
  extracted: TlsConfigExtract,
  ctx: CollectorContext,
): DiscoveryObservation {
  const contentFingerprint = fingerprintBytes(fileBytes);
  const observationId = fingerprintBytes(
    `tls-config|${contentFingerprint}|${sourcePath}`,
  ).slice(0, 32);
  const algorithm =
    extracted.declaredTlsProtocols[0] ?? "tls-config";
  const cal = calibrateConfidence({
    collectorId: "tls-config",
    observationKind: "PARSED_FROM_CONFIGURATION",
    method: "tls-terminator-config-parse",
  });

  const baseEvidence: DiscoveryEvidence = {
    collectorId: "tls-config",
    collectorVersion: COLLECTOR_VERSION,
    runId: ctx.runId,
    observedAt: ctx.nowIso,
    scopeId: ctx.scope.scopeId,
    method: "tls-terminator-config-parse",
    observationKind: "PARSED_FROM_CONFIGURATION",
    sourceReference: sourcePath,
    contentFingerprint,
    confidence: cal.confidence,
    confidenceBand: cal.band,
    confidenceBasis: cal.basis,
    notes: [
      ...confidenceNotes(cal),
      ...tlsDeclaredHonestyNotes("tls-config"),
      "TLS terminator configuration declared in filesystem config (artifact parsed as config text)",
      "Not certificate or private-key metadata observation — path refs are not opened",
      "Not runtime use observed — config file presence ≠ loaded process state",
      "Not negotiated crypto observed — declared ciphers/protocols ≠ handshake result",
      `tlsConfigFlavor=${extracted.flavor}`,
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
      "Absence of a directive is not proof of absence of that crypto elsewhere",
    ],
  };
  const evidence = withTlsConfigProvenanceOverlay(baseEvidence, observationId);

  const draft = applyClassification({
    assetType: "configuration" as const,
    algorithm,
    algorithmFamily: familyOf(algorithm),
    roles: ["tls"] as const,
    sourceLocation: sourcePath,
    discoverySources: ["tls-config"],
    observationKind: "PARSED_FROM_CONFIGURATION" as const,
    quantumClassification: "UNKNOWN" as const,
    migrationPriority: 0,
    classificationReasons: [] as string[],
    evidence: [evidence],
    metadata: {
      collectionProfile: "filesystem_tls_config",
      tlsConfigFlavor: extracted.flavor,
      algorithmMeaning: "tls-terminator-config-declared",
      declaredTlsProtocols: extracted.declaredTlsProtocols.join(","),
      declaredCipherSuites: extracted.declaredCipherSuites.join(","),
      declaredCertificatePathRefs:
        extracted.declaredCertificatePathRefs.join(","),
      declaredPrivateKeyPathRefs: extracted.declaredPrivateKeyPathRefs.join(","),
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
    collectorId: "tls-config",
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

export const tlsConfigCollector: DiscoveryCollector = {
  id: "tls-config",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];
    let candidates = 0;

    for (const root of ctx.scope.filesystemRoots) {
      const files = await walkTlsConfigCandidates(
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
                  collectorId: "tls-config",
                  status: "partial",
                  code: "FILE_TOO_LARGE",
                  message: "skipped oversized TLS config candidate",
                  retriable: false,
                });
              }
              continue;
            }
            throw err;
          }

          // Hard refuse: never inventory private-key PEM bodies.
          if (/BEGIN ([A-Z0-9]+ )?PRIVATE KEY/.test(text)) {
            failures.push({
              collectorId: "tls-config",
              status: "partial",
              code: "PRIVATE_KEY_REFUSED",
              message: "refused config candidate containing private-key PEM",
              retriable: false,
            });
            continue;
          }

          if (text.trim().length === 0) {
            failures.push({
              collectorId: "tls-config",
              status: "partial",
              code: "MALFORMED_CONFIG",
              message: `empty TLS config candidate: ${file}`,
              retriable: false,
            });
            continue;
          }

          const extracted = extractTlsTerminatorConfig(text);
          if (!extracted) {
            continue;
          }

          observations.push(toObservation(file, fileBytes, extracted, ctx));
        } catch (err) {
          failures.push({
            collectorId: "tls-config",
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
        collectorId: "tls-config",
        status: "ok",
        code: "NO_FILES",
        message: "no TLS terminator config candidates under scope",
        retriable: false,
      });
    }

    return { collectorId: "tls-config", observations, failures };
  },
};

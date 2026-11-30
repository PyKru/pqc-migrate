import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { fingerprintBytes } from "../identity";
import { assertPathInScope } from "../scope";
import type { CryptographicRole, DiscoveryObservation } from "../types";
import {
  COLLECTOR_VERSION,
  type CollectorContext,
  type CollectorResult,
  type DiscoveryCollector,
} from "./contract";

const CODE_EXT = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".py",
  ".go",
  ".java",
]);

const PATTERNS: Array<{
  pattern: RegExp;
  algorithm: string;
  roles: CryptographicRole[];
  note: string;
}> = [
  {
    pattern: /createSign\s*\(\s*['"]RSA-|RSA-PSS|publicEncrypt|privateDecrypt|RSA-OAEP/i,
    algorithm: "RSA",
    roles: ["digital-signature", "key-encapsulation"],
    note: "Static RSA API reference in source — not runtime proof",
  },
  {
    pattern: /createECDH|ECDH\.|X25519|diffieHellman/i,
    algorithm: "ECDH",
    roles: ["key-establishment"],
    note: "Static ECDH/X25519 API reference",
  },
  {
    pattern: /ecdsa|ECDSA|P-256|P-384/i,
    algorithm: "ECDSA",
    roles: ["digital-signature"],
    note: "Static ECDSA / P-curve reference",
  },
  {
    pattern: /Ed25519|ed25519/i,
    algorithm: "Ed25519",
    roles: ["digital-signature", "ssh-authentication"],
    note: "Static Ed25519 reference",
  },
  {
    pattern: /ML-KEM|mlkem|Kyber/i,
    algorithm: "ML-KEM",
    roles: ["key-encapsulation"],
    note: "Static ML-KEM / Kyber reference",
  },
  {
    pattern: /ML-DSA|mldsa|Dilithium/i,
    algorithm: "ML-DSA",
    roles: ["digital-signature"],
    note: "Static ML-DSA / Dilithium reference",
  },
  {
    pattern: /createCipheriv\s*\(\s*['"]aes-|AES-256-GCM|aes-256-gcm/i,
    algorithm: "AES-256-GCM",
    roles: ["bulk-encryption"],
    note: "Static AES API reference",
  },
  {
    pattern: /createHash\s*\(\s*['"]sha(256|384|512)/i,
    algorithm: "SHA-2",
    roles: ["hashing"],
    note: "Static SHA-2 hash API reference",
  },
];

async function walkCode(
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
      if (e.name === "node_modules" || e.name === ".git" || e.name === "dist")
        continue;
      const full = path.join(dir, e.name);
      try {
        const st = await fs.lstat(full);
        if (st.isSymbolicLink()) continue;
        if (st.isDirectory()) await walk(full, depth + 1);
        else if (st.isFile() && CODE_EXT.has(path.extname(e.name).toLowerCase()))
          out.push(full);
      } catch {
        /* skip */
      }
    }
  }
  await walk(root, 0);
  return out;
}

export const sourceCodeCollector: DiscoveryCollector = {
  id: "source-code",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];

    for (const root of ctx.scope.filesystemRoots) {
      const files = await walkCode(root, ctx.scope.maxDepth, ctx.scope.maxFiles);
      for (const file of files) {
        try {
          assertPathInScope(ctx.scope, file);
          const st = await fs.lstat(file);
          if (st.size > ctx.scope.maxFileBytes) continue;
          const text = await fs.readFile(file, "utf8");
          for (const rule of PATTERNS) {
            if (!rule.pattern.test(text)) continue;
            const draft = applyClassification({
              assetType: "source-reference" as const,
              algorithm: rule.algorithm,
              algorithmFamily: familyOf(rule.algorithm),
              roles: rule.roles,
              sourceLocation: file,
              discoverySources: ["source-code"],
              observationKind: "PARSED_FROM_SOURCE" as const,
              quantumClassification: "UNKNOWN" as const,
              migrationPriority: 0,
              classificationReasons: [] as string[],
              evidence: [
                {
                  collectorId: "source-code",
                  collectorVersion: COLLECTOR_VERSION,
                  runId: ctx.runId,
                  observedAt: ctx.nowIso,
                  scopeId: ctx.scope.scopeId,
                  method: "static-pattern",
                  observationKind: "PARSED_FROM_SOURCE",
                  sourceReference: file,
                  contentFingerprint: fingerprintBytes(text.slice(0, 64_000)),
                  confidence: 0.55,
                  notes: [rule.note],
                },
              ],
              metadata: { languageHint: path.extname(file) },
            });
            observations.push({
              provisionalId: fingerprintBytes(`${file}:${rule.algorithm}`).slice(
                0,
                16,
              ),
              asset: {
                ...draft,
                roles: [...draft.roles],
                evidence: [...draft.evidence],
                classificationReasons: [...draft.classificationReasons],
                discoverySources: [...draft.discoverySources],
              },
            });
          }
        } catch (err) {
          failures.push({
            collectorId: "source-code",
            status: "partial",
            code: "SOURCE_READ",
            message: err instanceof Error ? err.message : String(err),
            retriable: false,
          });
        }
      }
    }

    return { collectorId: "source-code", observations, failures };
  },
};

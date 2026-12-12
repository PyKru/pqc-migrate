import { promises as fs } from "node:fs";
import path from "node:path";
import { applyClassification, familyOf } from "../classify";
import { calibrateConfidence, confidenceNotes } from "../confidence";
import { fingerprintBytes } from "../identity";
import { DiscoveryFsError, readFileNoFollow } from "../safe-fs";
import { assertPathInScope } from "../scope";
import type {
  CryptographicRole,
  DiscoveryEvidence,
  DiscoveryObservation,
  ObservationKind,
  SourceDetectionCategory,
} from "../types";
import {
  COLLECTOR_VERSION,
  type CollectorContext,
  type CollectorResult,
  type DiscoveryCollector,
} from "./contract";
import { assertSourceCodeHonesty } from "./source-code-honesty";

/** Shared honesty banner — static source match ≠ runtime cryptographic use. */
export const SOURCE_STATIC_ONLY_NOTE =
  "Static source analysis only — not proof of runtime cryptographic use" as const;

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
  categoryIfCode: SourceDetectionCategory;
  /**
   * api-shaped patterns include string-literal arguments (createSign("RSA-…")).
   * Match those against full text; name-only patterns use partitioned channels
   * so comments/strings cannot look like active usage.
   */
  matchMode: "api-shaped" | "name-only";
}> = [
  {
    pattern:
      /createSign\s*\(\s*['"]RSA-|RSA-PSS|publicEncrypt|privateDecrypt|RSA-OAEP/i,
    algorithm: "RSA",
    roles: ["digital-signature", "key-encapsulation"],
    note: "Static RSA API reference in source",
    categoryIfCode: "API_CALL_DETECTED",
    matchMode: "api-shaped",
  },
  {
    pattern: /createECDH|ECDH\.|X25519|diffieHellman/i,
    algorithm: "ECDH",
    roles: ["key-establishment"],
    note: "Static ECDH/X25519 API reference in source",
    categoryIfCode: "API_CALL_DETECTED",
    matchMode: "api-shaped",
  },
  {
    pattern: /ecdsa|ECDSA|P-256|P-384/i,
    algorithm: "ECDSA",
    roles: ["digital-signature"],
    note: "Static ECDSA / P-curve reference in source",
    categoryIfCode: "API_REFERENCE_DETECTED",
    matchMode: "name-only",
  },
  {
    pattern: /Ed25519|ed25519/i,
    algorithm: "Ed25519",
    roles: ["digital-signature", "ssh-authentication"],
    note: "Static Ed25519 reference in source",
    categoryIfCode: "API_REFERENCE_DETECTED",
    matchMode: "name-only",
  },
  {
    pattern: /ML-KEM|mlkem|Kyber/i,
    algorithm: "ML-KEM",
    roles: ["key-encapsulation"],
    note: "Static ML-KEM / Kyber reference in source",
    categoryIfCode: "API_REFERENCE_DETECTED",
    matchMode: "name-only",
  },
  {
    pattern: /ML-DSA|mldsa|Dilithium/i,
    algorithm: "ML-DSA",
    roles: ["digital-signature"],
    note: "Static ML-DSA / Dilithium reference in source",
    categoryIfCode: "API_REFERENCE_DETECTED",
    matchMode: "name-only",
  },
  {
    pattern: /createCipheriv\s*\(\s*['"]aes-|AES-256-GCM|aes-256-gcm/i,
    algorithm: "AES-256-GCM",
    roles: ["bulk-encryption"],
    note: "Static AES API reference in source",
    categoryIfCode: "API_CALL_DETECTED",
    matchMode: "api-shaped",
  },
  {
    pattern: /createHash\s*\(\s*['"]sha(256|384|512)/i,
    algorithm: "SHA-2",
    roles: ["hashing"],
    note: "Static SHA-2 hash API reference in source",
    categoryIfCode: "API_CALL_DETECTED",
    matchMode: "api-shaped",
  },
];

/**
 * Split source into code / comment / string channels without executing it.
 * Used so comment and string matches cannot masquerade as API usage (ADV-DISC-003).
 */
export function partitionSourceText(
  text: string,
  ext: string,
): { code: string; comments: string; strings: string } {
  const codeChars: string[] = [];
  const commentChars: string[] = [];
  const stringChars: string[] = [];
  const isPy = ext === ".py";
  let i = 0;
  let state: "code" | "line" | "block" | "sq" | "dq" | "tq" = "code";

  const push = (ch: string, bucket: "code" | "comments" | "strings") => {
    const nl = ch === "\n" ? "\n" : " ";
    codeChars.push(bucket === "code" ? ch : nl);
    commentChars.push(bucket === "comments" ? ch : nl);
    stringChars.push(bucket === "strings" ? ch : nl);
  };

  while (i < text.length) {
    const c = text[i]!;
    const n = text[i + 1];

    if (state === "code") {
      if (!isPy && c === "/" && n === "/") {
        state = "line";
        push(c, "comments");
        push(n!, "comments");
        i += 2;
        continue;
      }
      if (!isPy && c === "/" && n === "*") {
        state = "block";
        push(c, "comments");
        push(n!, "comments");
        i += 2;
        continue;
      }
      if (isPy && c === "#") {
        state = "line";
        push(c, "comments");
        i += 1;
        continue;
      }
      if (c === "'" || c === '"') {
        // Python triple quotes
        if (isPy && text.slice(i, i + 3) === c + c + c) {
          state = "tq";
          push(c, "strings");
          push(c, "strings");
          push(c, "strings");
          i += 3;
          continue;
        }
        state = c === "'" ? "sq" : "dq";
        push(c, "strings");
        i += 1;
        continue;
      }
      if (c === "`" && !isPy) {
        state = "dq"; // treat template as string channel
        push(c, "strings");
        i += 1;
        continue;
      }
      push(c, "code");
      i += 1;
      continue;
    }

    if (state === "line") {
      push(c, "comments");
      if (c === "\n") state = "code";
      i += 1;
      continue;
    }

    if (state === "block") {
      push(c, "comments");
      if (c === "*" && n === "/") {
        push(n!, "comments");
        i += 2;
        state = "code";
        continue;
      }
      i += 1;
      continue;
    }

    if (state === "sq" || state === "dq") {
      push(c, "strings");
      if (c === "\\" && n) {
        push(n, "strings");
        i += 2;
        continue;
      }
      if ((state === "sq" && c === "'") || (state === "dq" && (c === '"' || c === "`"))) {
        state = "code";
      }
      i += 1;
      continue;
    }

    if (state === "tq") {
      push(c, "strings");
      if (text.slice(i, i + 3).match(/^('''|""")$/)) {
        push(text[i + 1]!, "strings");
        push(text[i + 2]!, "strings");
        i += 3;
        state = "code";
        continue;
      }
      i += 1;
      continue;
    }
  }

  return {
    code: codeChars.join(""),
    comments: commentChars.join(""),
    strings: stringChars.join(""),
  };
}

function kindForCategory(cat: SourceDetectionCategory): ObservationKind {
  // Static analysis never asserts DIRECTLY_OBSERVED runtime use.
  if (cat === "COMMENT_MATCH" || cat === "STRING_LITERAL_MATCH") return "UNKNOWN";
  return "PARSED_FROM_SOURCE";
}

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

/** Prefer sized NIST names when present in the scanned text (family-only otherwise). */
function extractParameterSetHint(
  algorithm: string,
  text: string,
): string | undefined {
  const upper = text.toUpperCase();
  if (/ML-KEM|KYBER/i.test(algorithm)) {
    const m = upper.match(/\bML-KEM-(512|768|1024)\b/)
      ?? upper.match(/\bKYBER(512|768|1024)\b/);
    if (m) {
      const size = m[1];
      return `ML-KEM-${size}`;
    }
  }
  if (/ML-DSA|DILITHIUM/i.test(algorithm)) {
    const m = upper.match(/\bML-DSA-(44|65|87)\b/);
    if (m) return `ML-DSA-${m[1]}`;
  }
  return undefined;
}

function emitFinding(
  ctx: CollectorContext,
  file: string,
  text: string,
  rule: (typeof PATTERNS)[number],
  category: SourceDetectionCategory,
): DiscoveryObservation {
  const observationKind = kindForCategory(category);
  const cal = calibrateConfidence({
    collectorId: "source-code",
    observationKind,
    method: "static-partitioned-pattern",
    detectionCategory: category,
  });
  const parameterSet = extractParameterSetHint(rule.algorithm, text);
  const draft = applyClassification({
    assetType: "source-reference" as const,
    algorithm: parameterSet ?? rule.algorithm,
    algorithmFamily: familyOf(rule.algorithm),
    parameterSet,
    roles: rule.roles,
    sourceLocation: file,
    discoverySources: ["source-code"],
    observationKind,
    detectionCategory: category,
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
        method: "static-partitioned-pattern",
        observationKind,
        sourceReference: file,
        contentFingerprint: fingerprintBytes(text.slice(0, 64_000)),
        confidence: cal.confidence,
        confidenceBand: cal.band,
        confidenceBasis: cal.basis,
        notes: [
          ...confidenceNotes(cal),
          rule.note,
          SOURCE_STATIC_ONLY_NOTE,
          `detectionCategory=${category}`,
          ...(parameterSet
            ? [`parameterSetHint=${parameterSet} (from source text; not runtime proof)`]
            : ["parameterSetHint=absent (family-only)"]),
        ],
      } satisfies DiscoveryEvidence,
    ],
    metadata: {
      languageHint: path.extname(file),
      detectionCategory: category,
      staticAnalysisOnly: "true",
      runtimeUseAsserted: "false",
      ...(parameterSet ? { parameterSetHint: parameterSet } : {}),
    },
  });
  const observationId = fingerprintBytes(
    `${file}|${rule.algorithm}|${category}`,
  ).slice(0, 32);
  const asset = {
    ...draft,
    roles: [...draft.roles],
    evidence: draft.evidence as DiscoveryEvidence[],
    classificationReasons: [...draft.classificationReasons],
    discoverySources: [...draft.discoverySources],
  };
  // L-SOURCE-INVENT-SOT: fail-closed invent assert at emission.
  assertSourceCodeHonesty({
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
          let text: string;
          try {
            text = (await readFileNoFollow(file, {
              maxBytes: ctx.scope.maxFileBytes,
              encoding: "utf8",
            })) as string;
          } catch (err) {
            if (
              err instanceof DiscoveryFsError &&
              (err.code === "FILE_TOO_LARGE" || err.code === "SYMLINK_REFUSED")
            ) {
              if (err.code === "FILE_TOO_LARGE") {
                failures.push({
                  collectorId: "source-code",
                  status: "partial",
                  code: "FILE_TOO_LARGE",
                  message: `skipped oversized source candidate: ${file}`,
                  retriable: false,
                });
              }
              continue;
            }
            throw err;
          }
          const ext = path.extname(file).toLowerCase();
          const parts = partitionSourceText(text, ext);

          for (const rule of PATTERNS) {
            if (rule.matchMode === "api-shaped") {
              if (!rule.pattern.test(text)) continue;
              const apiTokenInCode =
                /createSign|publicEncrypt|privateDecrypt|createECDH|createCipheriv|createHash|ECDH\.|diffieHellman|X25519/i.test(
                  parts.code,
                );
              if (apiTokenInCode) {
                observations.push(
                  emitFinding(ctx, file, text, rule, rule.categoryIfCode),
                );
              } else if (rule.pattern.test(parts.comments)) {
                observations.push(
                  emitFinding(ctx, file, text, rule, "COMMENT_MATCH"),
                );
              } else if (rule.pattern.test(parts.strings)) {
                observations.push(
                  emitFinding(ctx, file, text, rule, "STRING_LITERAL_MATCH"),
                );
              }
              continue;
            }

            const inCode = rule.pattern.test(parts.code);
            const inComments = rule.pattern.test(parts.comments);
            const inStrings = rule.pattern.test(parts.strings);

            if (inCode) {
              observations.push(
                emitFinding(ctx, file, text, rule, rule.categoryIfCode),
              );
            } else if (inStrings) {
              observations.push(
                emitFinding(ctx, file, text, rule, "STRING_LITERAL_MATCH"),
              );
            } else if (inComments) {
              observations.push(
                emitFinding(ctx, file, text, rule, "COMMENT_MATCH"),
              );
            }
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

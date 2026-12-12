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
} from "../types";
import {
  COLLECTOR_VERSION,
  type CollectorResult,
  type DiscoveryCollector,
} from "./contract";
import { assertDependenciesHonesty } from "./dependencies-honesty";

/** Shared honesty banner — manifest presence ≠ runtime cryptographic use. */
export const DEPENDENCIES_MANIFEST_ONLY_NOTE =
  "Manifest dependency only — not proof of runtime cryptographic use" as const;

const HINTS: Array<{
  pattern: RegExp;
  algorithm: string;
  roles: CryptographicRole[];
  note: string;
}> = [
  {
    pattern: /@noble\/post-quantum|mlkem|mldsa-wasm|liboqs|pqcrypto/i,
    algorithm: "PQC-library",
    roles: ["key-encapsulation", "digital-signature"],
    note: "PQC library dependency — installed capability, not proof of runtime use",
  },
  {
    pattern: /jsonwebtoken|jose|pyjwt/i,
    algorithm: "JWT-crypto",
    roles: ["digital-signature"],
    note: "JWT crypto library dependency — not proof of runtime use",
  },
  {
    pattern: /node-forge|@peculiar\/x509|openssl/i,
    algorithm: "crypto-library",
    roles: ["unknown"],
    note: "Classical crypto / X.509 library dependency — not proof of runtime use",
  },
  {
    pattern: /bcrypt|argon2/i,
    algorithm: "password-kdf",
    roles: ["key-derivation"],
    note: "Password KDF library — not a public-key PQC migration driver; not proof of runtime use",
  },
];

function namesFromPackageJson(doc: unknown): string[] {
  const out: string[] = [];
  if (!doc || typeof doc !== "object") return out;
  const record = doc as Record<string, unknown>;
  for (const section of ["dependencies", "devDependencies", "optionalDependencies"]) {
    const value = record[section];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      out.push(...Object.keys(value as Record<string, unknown>));
    }
  }
  return out;
}

function namesFromRequirements(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => l.split(/[=<>!~]/)[0]!.trim());
}

async function findManifests(
  root: string,
  maxDepth: number,
  maxFiles: number,
): Promise<string[]> {
  const out: string[] = [];
  const names = new Set(["package.json", "requirements.txt", "pyproject.toml"]);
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
        else if (st.isFile() && names.has(e.name)) out.push(full);
      } catch {
        /* skip */
      }
    }
  }
  await walk(root, 0);
  return out;
}

export const dependenciesCollector: DiscoveryCollector = {
  id: "dependencies",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];

    for (const root of ctx.scope.filesystemRoots) {
      const candidates = await findManifests(
        root,
        ctx.scope.maxDepth,
        ctx.scope.maxFiles,
      );
      for (const file of candidates) {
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
              (err.code === "FILE_TOO_LARGE" ||
                err.code === "SYMLINK_REFUSED" ||
                err.code === "NOT_A_FILE")
            ) {
              if (err.code === "FILE_TOO_LARGE") {
                failures.push({
                  collectorId: "dependencies",
                  status: "partial",
                  code: "FILE_TOO_LARGE",
                  message: `skipped oversized dependency manifest: ${file}`,
                  retriable: false,
                });
              }
              continue;
            }
            throw err;
          }

          let names: string[] = [];
          if (file.endsWith("package.json")) {
            let doc: unknown = null;
            try {
              doc = JSON.parse(text);
            } catch {
              doc = null;
            }
            names = namesFromPackageJson(doc);
          } else if (file.endsWith("requirements.txt")) {
            names = namesFromRequirements(text);
          } else if (file.endsWith("pyproject.toml")) {
            names = [...text.matchAll(/["']([A-Za-z0-9_.-]+)["']\s*[>=<]/g)].map(
              (m) => m[1]!,
            );
          }
          for (const name of names) {
            for (const hint of HINTS) {
              if (!hint.pattern.test(name)) continue;
              const depCal = calibrateConfidence({
                collectorId: "dependencies",
                observationKind: "INFERRED",
                method: "manifest-parse",
              });
              const draft = applyClassification({
                assetType: "dependency" as const,
                algorithm: `${hint.algorithm}:${name}`,
                algorithmFamily: familyOf(hint.algorithm),
                roles: hint.roles,
                sourceLocation: file,
                discoverySources: ["dependencies"],
                observationKind: "INFERRED" as const,
                quantumClassification: "UNKNOWN" as const,
                migrationPriority: 0,
                classificationReasons: [] as string[],
                evidence: [
                  {
                    collectorId: "dependencies",
                    collectorVersion: COLLECTOR_VERSION,
                    runId: ctx.runId,
                    observedAt: ctx.nowIso,
                    scopeId: ctx.scope.scopeId,
                    method: "manifest-parse",
                    observationKind: "INFERRED",
                    sourceReference: `${file}#${name}`,
                    contentFingerprint: fingerprintBytes(`${file}:${name}`),
                    confidence: depCal.confidence,
                    confidenceBand: depCal.band,
                    confidenceBasis: depCal.basis,
                    notes: [
                      ...confidenceNotes(depCal),
                      hint.note,
                      DEPENDENCIES_MANIFEST_ONLY_NOTE,
                    ],
                  } satisfies DiscoveryEvidence,
                ],
                metadata: {
                  packageName: name,
                  manifestOnly: "true",
                  runtimeUseAsserted: "false",
                },
              });
              const observationId = fingerprintBytes(
                `dependencies|${file}|${name}`,
              ).slice(0, 32);
              const asset = {
                ...draft,
                roles: [...draft.roles],
                evidence: draft.evidence as DiscoveryEvidence[],
                classificationReasons: [...draft.classificationReasons],
                discoverySources: [...draft.discoverySources],
              };
              // L-DEPS-INVENT-SOT: fail-closed invent assert at emission.
              assertDependenciesHonesty({
                observationKind: asset.observationKind,
                metadata: asset.metadata,
                notes: asset.evidence.flatMap((e) => e.notes ?? []),
              });
              observations.push({
                observationId,
                provisionalId: observationId.slice(0, 16),
                asset,
              });
            }
          }
        } catch (err) {
          failures.push({
            collectorId: "dependencies",
            status: "partial",
            code: "MANIFEST",
            message: err instanceof Error ? err.message : String(err),
            retriable: false,
          });
        }
      }
    }

    return { collectorId: "dependencies", observations, failures };
  },
};

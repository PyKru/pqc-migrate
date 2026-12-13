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

/** Manifest-evidenced dependency identity (TRANSFORM-05 WP-DISCOVERY-08). */
export type ManifestDepIdentity = {
  name: string;
  /** Declared version/range string when present — never invent. */
  version?: string;
};

function depsFromPackageJson(doc: unknown): ManifestDepIdentity[] {
  const out: ManifestDepIdentity[] = [];
  if (!doc || typeof doc !== "object") return out;
  const record = doc as Record<string, unknown>;
  for (const section of [
    "dependencies",
    "devDependencies",
    "optionalDependencies",
  ]) {
    const value = record[section];
    if (value && typeof value === "object" && !Array.isArray(value)) {
      for (const [name, ver] of Object.entries(
        value as Record<string, unknown>,
      )) {
        const version =
          typeof ver === "string" && ver.trim() ? ver.trim() : undefined;
        out.push(version ? { name, version } : { name });
      }
    }
  }
  return out;
}

/** Root package.json license string when present — never invent. */
function rootLicenseFromPackageJson(doc: unknown): string | undefined {
  if (!doc || typeof doc !== "object") return undefined;
  const license = (doc as Record<string, unknown>).license;
  if (typeof license === "string" && license.trim()) return license.trim();
  return undefined;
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

          let deps: ManifestDepIdentity[] = [];
          let packageDoc: unknown = null;
          if (file.endsWith("package.json")) {
            try {
              packageDoc = JSON.parse(text);
            } catch {
              packageDoc = null;
            }
            deps = depsFromPackageJson(packageDoc);
          } else if (file.endsWith("requirements.txt")) {
            deps = namesFromRequirements(text).map((name) => ({ name }));
          } else if (file.endsWith("pyproject.toml")) {
            deps = [
              ...text.matchAll(/["']([A-Za-z0-9_.-]+)["']\s*[>=<]/g),
            ].map((m) => ({ name: m[1]! }));
          }

          const pushDepObservation = (input: {
            name: string;
            version?: string;
            license?: string;
            sourceSuffix: string;
            hint: (typeof HINTS)[number];
          }) => {
            const depCal = calibrateConfidence({
              collectorId: "dependencies",
              observationKind: "INFERRED",
              method: "manifest-parse",
            });
            const draft = applyClassification({
              assetType: "dependency" as const,
              algorithm: `${input.hint.algorithm}:${input.name}`,
              algorithmFamily: familyOf(input.hint.algorithm),
              roles: input.hint.roles,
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
                  sourceReference: `${file}#${input.sourceSuffix}`,
                  contentFingerprint: fingerprintBytes(
                    `${file}:${input.sourceSuffix}`,
                  ),
                  confidence: depCal.confidence,
                  confidenceBand: depCal.band,
                  confidenceBasis: depCal.basis,
                  notes: [
                    ...confidenceNotes(depCal),
                    input.hint.note,
                    DEPENDENCIES_MANIFEST_ONLY_NOTE,
                  ],
                } satisfies DiscoveryEvidence,
              ],
              metadata: {
                packageName: input.name,
                manifestOnly: "true",
                runtimeUseAsserted: "false",
                // WP-DISCOVERY-08: version/license only when manifest-evidenced.
                ...(input.version ? { packageVersion: input.version } : {}),
                ...(input.license ? { packageLicense: input.license } : {}),
              },
            });
            const asset = {
              ...draft,
              roles: [...draft.roles],
              evidence: draft.evidence as DiscoveryEvidence[],
              classificationReasons: [...draft.classificationReasons],
              discoverySources: [...draft.discoverySources],
            };
            assertDependenciesHonesty({
              observationKind: asset.observationKind,
              metadata: asset.metadata,
              notes: asset.evidence.flatMap((e) => e.notes ?? []),
            });
            const observationId = fingerprintBytes(
              `dependencies|${file}|${input.sourceSuffix}`,
            ).slice(0, 32);
            observations.push({
              observationId,
              provisionalId: observationId.slice(0, 16),
              asset,
            });
          };

          for (const dep of deps) {
            for (const hint of HINTS) {
              if (!hint.pattern.test(dep.name)) continue;
              pushDepObservation({
                name: dep.name,
                version: dep.version,
                sourceSuffix: dep.name,
                hint,
              });
            }
          }

          // Self-package: root name/version/license when name matches a hint.
          if (packageDoc && typeof packageDoc === "object") {
            const record = packageDoc as Record<string, unknown>;
            const selfName =
              typeof record.name === "string" ? record.name.trim() : "";
            const selfVersion =
              typeof record.version === "string" && record.version.trim()
                ? record.version.trim()
                : undefined;
            const selfLicense = rootLicenseFromPackageJson(packageDoc);
            if (selfName) {
              for (const hint of HINTS) {
                if (!hint.pattern.test(selfName)) continue;
                pushDepObservation({
                  name: selfName,
                  version: selfVersion,
                  license: selfLicense,
                  sourceSuffix: `self:${selfName}`,
                  hint,
                });
              }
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

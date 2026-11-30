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
    note: "JWT crypto library dependency",
  },
  {
    pattern: /node-forge|@peculiar\/x509|openssl/i,
    algorithm: "crypto-library",
    roles: ["unknown"],
    note: "Classical crypto / X.509 library dependency",
  },
  {
    pattern: /bcrypt|argon2/i,
    algorithm: "password-kdf",
    roles: ["key-derivation"],
    note: "Password KDF library — not a public-key PQC migration driver",
  },
];

async function readJson(file: string): Promise<unknown | null> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    return null;
  }
}

function namesFromPackageJson(doc: any): string[] {
  const out: string[] = [];
  for (const section of ["dependencies", "devDependencies", "optionalDependencies"]) {
    if (doc?.[section] && typeof doc[section] === "object") {
      out.push(...Object.keys(doc[section]));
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

export const dependenciesCollector: DiscoveryCollector = {
  id: "dependencies",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];

    for (const root of ctx.scope.filesystemRoots) {
      const candidates = [
        path.join(root, "package.json"),
        path.join(root, "requirements.txt"),
        path.join(root, "pyproject.toml"),
      ];
      for (const file of candidates) {
        try {
          assertPathInScope(ctx.scope, file);
          const st = await fs.lstat(file).catch(() => null);
          if (!st || st.isSymbolicLink() || !st.isFile()) continue;
          if (st.size > ctx.scope.maxFileBytes) continue;

          let names: string[] = [];
          if (file.endsWith("package.json")) {
            const doc = await readJson(file);
            names = namesFromPackageJson(doc);
          } else if (file.endsWith("requirements.txt")) {
            names = namesFromRequirements(await fs.readFile(file, "utf8"));
          } else if (file.endsWith("pyproject.toml")) {
            const text = await fs.readFile(file, "utf8");
            names = [...text.matchAll(/["']([A-Za-z0-9_.-]+)["']\s*[>=<]/g)].map(
              (m) => m[1]!,
            );
          }

          for (const name of names) {
            for (const hint of HINTS) {
              if (!hint.pattern.test(name)) continue;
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
                    confidence: 0.4,
                    notes: [hint.note],
                  },
                ],
                metadata: { packageName: name },
              });
              observations.push({
                provisionalId: fingerprintBytes(`${file}:${name}`).slice(0, 16),
                asset: {
                  ...draft,
                  roles: [...draft.roles],
                  evidence: [...draft.evidence],
                  classificationReasons: [...draft.classificationReasons],
                  discoverySources: [...draft.discoverySources],
                },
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

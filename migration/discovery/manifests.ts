import { promises as fs } from "node:fs";
import path from "node:path";
import type { DiscoveredDependency } from "./types";
import { createHash } from "node:crypto";

const CRYPTO_PACKAGE_HINTS: Array<{
  pattern: RegExp;
  algorithm: string;
  purpose: DiscoveredDependency["purpose"];
}> = [
  { pattern: /openssl|node-forge|@peculiar\/x509/i, algorithm: "crypto-library", purpose: "unknown" },
  { pattern: /@noble\/post-quantum|liboqs|pqcrypto|oqs-provider/i, algorithm: "PQC-library", purpose: "key-transport" },
  { pattern: /jsonwebtoken|jose|pyjwt|passport-jwt/i, algorithm: "JWT-crypto", purpose: "api-authentication" },
  { pattern: /bcrypt|argon2|scrypt/i, algorithm: "password-kdf", purpose: "unknown" },
  { pattern: /libsodium|tweetnacl|sodium/i, algorithm: "libsodium", purpose: "key-transport" },
  { pattern: /cryptography|pycryptodome|PyOpenSSL/i, algorithm: "python-crypto", purpose: "unknown" },
  { pattern: /BouncyCastle|org\.bouncycastle/i, algorithm: "BouncyCastle", purpose: "unknown" },
  { pattern: /System\.Security\.Cryptography/i, algorithm: "dotnet-crypto", purpose: "unknown" },
];

function mkDep(
  sourcePath: string,
  algorithm: string,
  purpose: DiscoveredDependency["purpose"],
  notes: string,
): DiscoveredDependency {
  return {
    id: createHash("sha256")
      .update(`${sourcePath}:${algorithm}:${purpose}:manifest`)
      .digest("hex")
      .slice(0, 16),
    sourcePath,
    assetType: "library",
    algorithm,
    purpose,
    system: path.basename(path.dirname(sourcePath)),
    location: sourcePath,
    dataSensitivity: "medium",
    dependencies: [],
    migrationPriority: 55,
    compatibilityNotes: notes,
    integrationRisks: ["Manifest dependency — confirm runtime linkage"],
    assessedAt: new Date().toISOString(),
    inferred: true,
    confidence: "inferred",
    evidenceReference: `${sourcePath}#manifest`,
    assessmentStatus: "pending",
    keyFormat: "unknown",
    readOnly: true,
  };
}

async function readIfExists(file: string): Promise<string | null> {
  try {
    return await fs.readFile(file, "utf8");
  } catch {
    return null;
  }
}

function pushHints(
  deps: DiscoveredDependency[],
  sourcePath: string,
  names: string[],
) {
  for (const name of names) {
    for (const hint of CRYPTO_PACKAGE_HINTS) {
      if (hint.pattern.test(name)) {
        deps.push(
          mkDep(
            sourcePath,
            `${hint.algorithm}:${name}`,
            hint.purpose,
            `Dependency manifest entry "${name}" — static inspection only; code not executed.`,
          ),
        );
      }
    }
  }
}

/**
 * Static dependency-manifest discovery. Never executes package scripts.
 */
export async function discoverManifestDeps(
  rootPath: string,
): Promise<DiscoveredDependency[]> {
  const abs = path.resolve(rootPath);
  const deps: DiscoveredDependency[] = [];
  const files: string[] = [];

  async function walk(dir: string) {
    let entries;
    try {
      entries = await fs.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (e.name === "node_modules" || e.name === ".git" || e.name === "target") {
        continue;
      }
      const full = path.join(dir, e.name);
      if (e.isDirectory()) await walk(full);
      else files.push(full);
    }
  }
  await walk(abs);

  for (const file of files) {
    const base = path.basename(file);
    if (base === "package.json") {
      const raw = await readIfExists(file);
      if (!raw) continue;
      try {
        const pkg = JSON.parse(raw) as {
          dependencies?: Record<string, string>;
          devDependencies?: Record<string, string>;
          optionalDependencies?: Record<string, string>;
        };
        const names = [
          ...Object.keys(pkg.dependencies ?? {}),
          ...Object.keys(pkg.devDependencies ?? {}),
          ...Object.keys(pkg.optionalDependencies ?? {}),
        ];
        pushHints(deps, file, names);
      } catch {
        /* ignore */
      }
    }
    if (base === "requirements.txt" || base === "pyproject.toml") {
      const raw = await readIfExists(file);
      if (!raw) continue;
      const names = raw
        .split(/\r?\n/)
        .map((l) => l.replace(/[#;=<>~!].*$/, "").trim())
        .filter(Boolean);
      pushHints(deps, file, names);
    }
    if (base === "go.mod") {
      const raw = await readIfExists(file);
      if (!raw) continue;
      const names = [...raw.matchAll(/^\s*(require\s+)?([^\s]+)/gm)].map(
        (m) => m[2],
      );
      pushHints(deps, file, names);
    }
    if (base === "Cargo.toml") {
      const raw = await readIfExists(file);
      if (!raw) continue;
      const names = [...raw.matchAll(/^([A-Za-z0-9_-]+)\s*=/gm)].map((m) => m[1]);
      pushHints(deps, file, names);
    }
    if (base === "pom.xml" || base === "build.gradle" || base === "build.gradle.kts") {
      const raw = await readIfExists(file);
      if (!raw) continue;
      pushHints(deps, file, [raw]);
    }
  }

  return deps;
}

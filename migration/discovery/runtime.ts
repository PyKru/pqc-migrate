import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { DiscoveredDependency } from "./types";

export interface RuntimeDiscoveryOptions {
  /** Process id to inspect (Linux /proc). */
  pid: number;
  /** Must be true — runtime inspection is opt-in and scoped. */
  authorize: boolean;
}

/**
 * Authorized runtime library hints via /proc/<pid>/maps (Linux).
 * Read-only; does not attach, inject, or modify the target process.
 * Never dumps memory or extracts keys.
 */
export async function discoverRuntimeCryptoHints(
  options: RuntimeDiscoveryOptions,
): Promise<{
  readOnly: true;
  authorized: true;
  pid: number;
  dependencies: DiscoveredDependency[];
  notes: string[];
}> {
  if (!options.authorize) {
    throw new Error(
      "Runtime discovery requires explicit authorization (authorize: true)",
    );
  }
  if (!Number.isInteger(options.pid) || options.pid <= 0) {
    throw new Error("Runtime discovery requires a positive integer pid");
  }

  const mapsPath = `/proc/${options.pid}/maps`;
  let maps: string;
  try {
    maps = await fs.readFile(mapsPath, "utf8");
  } catch (err) {
    throw new Error(
      `Unable to read ${mapsPath}: ${err instanceof Error ? err.message : String(err)}`,
    );
  }

  const libs = new Set<string>();
  for (const line of maps.split("\n")) {
    const m = line.match(/(\/\S+\.(?:so|dylib)(?:\.\S+)?)/);
    if (!m) continue;
    const lib = m[1];
    if (/libcrypto|libssl|liboqs|libsodium|bcrypt|fips/i.test(lib)) {
      libs.add(lib);
    }
  }

  const dependencies: DiscoveredDependency[] = [...libs].map((lib) => {
    const algorithm = /liboqs/i.test(lib)
      ? "liboqs-runtime"
      : /libssl|libcrypto/i.test(lib)
        ? "OpenSSL-runtime"
        : path.basename(lib);
    return {
      id: createHash("sha256")
        .update(`pid:${options.pid}:${lib}`)
        .digest("hex")
        .slice(0, 16),
      sourcePath: mapsPath,
      assetType: "library",
      algorithm,
      purpose: "unknown" as const,
      system: `pid-${options.pid}`,
      location: lib,
      dataSensitivity: "medium" as const,
      dependencies: [],
      migrationPriority: 65,
      compatibilityNotes:
        "Runtime-mapped crypto library observed via /proc maps (read-only). Not a full tracer; no code execution in target.",
      integrationRisks: [
        "Mapped library ≠ algorithm in use",
        "Confirm with owners before migration planning",
      ],
      assessedAt: new Date().toISOString(),
      inferred: true,
      confidence: "confirmed" as const,
      evidenceReference: `${mapsPath}#${lib}`,
      assessmentStatus: "pending" as const,
      keyFormat: "unknown" as const,
      readOnly: true as const,
      provider: "runtime-/proc",
    };
  });

  return {
    readOnly: true,
    authorized: true,
    pid: options.pid,
    dependencies,
    notes: [
      "Runtime discovery is scoped to library mapping hints only.",
      "This is not a full dynamic tracer or debugger attach.",
      "Private keys and process memory are never read.",
    ],
  };
}

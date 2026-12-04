/**
 * CRI-Discovery filesystem/TLS scope helpers — SoT after
 * CRI-TRANSFORM-01-B36 leaf extract (TX-P4-DISC fifth reversible leaf).
 *
 * Extracted from `discovery/scope.ts` (compatibility re-export retained at
 * old path). Scope validation / containment only — not a production cutover
 * grant; does not authorize TLS probes by itself beyond the existing
 * authorizeTls gate. Does not merge Model A/B inventories (ADR 0002). Holds
 * unchanged.
 */

import { existsSync, lstatSync, realpathSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { DiscoveryScope } from "./types";

export class DiscoveryScopeError extends Error {
  readonly code = "DISCOVERY_SCOPE" as const;
  constructor(message: string) {
    super(message);
    this.name = "DiscoveryScopeError";
  }
}

export interface DiscoveryScopeInput {
  filesystemRoots?: string[];
  /**
   * Local directories containing passive network telemetry files.
   * Resolved like filesystem roots; not walked by source/dependency collectors.
   */
  passiveTelemetryRoots?: string[];
  tlsEndpoints?: Array<{ host: string; port?: number }>;
  /** Must be true for any TLS endpoint probe. */
  authorizeTls?: boolean;
  maxFileBytes?: number;
  maxFiles?: number;
  maxDepth?: number;
  concurrency?: number;
  timeoutMs?: number;
  includeCollectors?: string[];
  maxPassiveRecords?: number;
}

function assertNoSymlink(p: string): void {
  try {
    const st = lstatSync(p);
    if (st.isSymbolicLink()) {
      throw new DiscoveryScopeError(`symlink rejected in discovery scope: ${p}`);
    }
  } catch (err) {
    if (err instanceof DiscoveryScopeError) throw err;
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return;
    throw err;
  }
}

/** Resolve and validate filesystem roots — no symlink follow, must exist. */
export function resolveFilesystemRoots(roots: string[]): string[] {
  const out: string[] = [];
  for (const root of roots) {
    if (!root || root.includes("\0")) {
      throw new DiscoveryScopeError("invalid filesystem root");
    }
    const resolved = path.resolve(root);
    if (!existsSync(resolved)) {
      throw new DiscoveryScopeError(`filesystem root does not exist: ${root}`);
    }
    assertNoSymlink(resolved);
    // Walk parents for symlink components
    let cur = resolved;
    while (true) {
      assertNoSymlink(cur);
      const parent = path.dirname(cur);
      if (parent === cur) break;
      cur = parent;
    }
    const real = realpathSync.native(resolved);
    if (real !== resolved && existsSync(resolved)) {
      // If realpath differs, ensure we still reject if any link was involved —
      // we already rejected symlink leaves; keep real for containment checks.
    }
    out.push(resolved);
  }
  return out;
}

export function buildDiscoveryScope(input: DiscoveryScopeInput = {}): DiscoveryScope {
  const filesystemRoots = resolveFilesystemRoots(input.filesystemRoots ?? []);
  const tlsRaw = input.tlsEndpoints ?? [];
  if (tlsRaw.length > 0 && input.authorizeTls !== true) {
    throw new DiscoveryScopeError(
      "TLS endpoint discovery requires authorizeTls: true and explicit allowlisted targets",
    );
  }
  const tlsEndpoints = tlsRaw.map((t) => {
    if (!t.host || /[\s/]/.test(t.host)) {
      throw new DiscoveryScopeError(`invalid TLS host: ${t.host}`);
    }
    const port = t.port ?? 443;
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new DiscoveryScopeError(`invalid TLS port: ${port}`);
    }
    return { host: t.host, port, authorize: true as const };
  });

  const passiveTelemetryRoots = resolveFilesystemRoots(
    input.passiveTelemetryRoots ?? [],
  );

  const defaultCollectors = [
    "certificates",
    "pkcs12",
    "jwks",
    "tls-endpoint",
    "source-code",
    "dependencies",
    "ssh",
    "kubernetes-tls",
    "tls-config",
    "apache-tls",
  ];
  let includeCollectors =
    input.includeCollectors ?? [...defaultCollectors];
  // Auto-enable passive-network when telemetry roots are provided and collectors
  // were not explicitly listed (additive; does not force when user overrides).
  if (
    !input.includeCollectors &&
    passiveTelemetryRoots.length > 0 &&
    !includeCollectors.includes("passive-network")
  ) {
    includeCollectors = [...includeCollectors, "passive-network"];
  }

  return {
    scopeId: randomUUID(),
    filesystemRoots,
    passiveTelemetryRoots,
    tlsEndpoints,
    maxFileBytes: input.maxFileBytes ?? 2_000_000,
    maxFiles: input.maxFiles ?? 5_000,
    maxDepth: input.maxDepth ?? 12,
    concurrency: Math.min(8, Math.max(1, input.concurrency ?? 4)),
    timeoutMs: input.timeoutMs ?? 8_000,
    followSymlinks: false,
    includeCollectors,
    maxPassiveRecords: input.maxPassiveRecords ?? 50_000,
  };
}

/** Ensure a candidate path stays under one of the scoped roots without following links. */
export function assertPathInScope(scope: DiscoveryScope, candidate: string): string {
  const resolved = path.resolve(candidate);
  assertNoSymlink(resolved);
  const ok = scope.filesystemRoots.some((root) => {
    const rel = path.relative(root, resolved);
    return rel === "" || (!rel.startsWith("..") && !path.isAbsolute(rel));
  });
  if (!ok) {
    throw new DiscoveryScopeError("path escapes discovery scope");
  }
  return resolved;
}

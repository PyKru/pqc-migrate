/**
 * Shared helpers for R9/R7 discovery plan / RI / reassess honesty HTTP surfaces.
 * Local-first; no remotes; fail-closed collectors (L-SILENT-COLLECTOR).
 * L-PATH-ENOENT: missing in-workspace roots fail-closed as 400 before runDiscovery.
 */
import { existsSync } from "node:fs";
import path from "node:path";
import { listCollectors } from "../../discovery";
import { parseRiskPosture, type RiskPosture } from "../../migration/assessment";

export const DISCOVERY_HONESTY_API_ID = "CRI-DISCOVERY-HONESTY-API-01" as const;

export const DEFAULT_PLAN_COLLECTORS = [
  "certificates",
  "apache-tls",
  "jwks",
  "ssh",
  "kubernetes-tls",
  "tls-config",
] as const;

export const DEFAULT_RI_COLLECTORS = [
  "certificates",
  "jwks",
  "source-code",
  "ssh",
  "tls-config",
] as const;

export const DEFAULT_REASSESS_COLLECTORS = [
  "certificates",
  "apache-tls",
  "jwks",
  "ssh",
  "kubernetes-tls",
  "tls-config",
  "source-code",
] as const;

export const DISCOVERY_HONESTY_BANNERS = {
  planning:
    "Planning ≠ execution. Local Discovery→CBOM→Assess→Plan only. Not production orchestration.",
  ri: "Lab RI applicability only. Quarantined research trust. Not org CONFIRMED. Not CONTINUOUS_INGESTION_READY.",
  reassess:
    "Local reassessment cycle only. Not continuous ingestion. Not production scale. Not CONTINUOUS_INGESTION_READY.",
  dualInventory:
    "Does not merge Model A/B inventories (ADR 0002). Opaque assetId correlation only.",
  tlsDeclared:
    "TLS config / Apache TLS / filesystem K8s TLS Secrets are declared config only — not negotiated handshake, not live cluster API, path refs not opened.",
} as const;

/**
 * True when `candidate` is the workspace root or a path strictly inside it.
 * Rejects naive prefix siblings (e.g. `${cwd}-evil`) that pass `startsWith(cwd)`.
 */
export function isPathInsideWorkspace(
  candidate: string,
  workspaceRoot: string = process.cwd(),
): boolean {
  const root = path.resolve(/* turbopackIgnore: true */ workspaceRoot);
  const resolved = path.resolve(/* turbopackIgnore: true */ candidate);
  const relative = path.relative(root, resolved);
  // Inside when relative is "" (same dir) or a non-escaping relative segment.
  return (
    relative === "" ||
    (relative !== ".." &&
      !relative.startsWith(`..${path.sep}`) &&
      !path.isAbsolute(relative))
  );
}

export function resolveWorkspacePath(inputPath: string | undefined): {
  ok: true;
  root: string;
} | { ok: false; error: string; status: 400 } {
  const cwd = process.cwd();
  const root = path.resolve(
    /* turbopackIgnore: true */ cwd,
    inputPath || "examples/discovery-lab",
  );
  if (!isPathInsideWorkspace(root, cwd)) {
    return {
      ok: false,
      error: "Path must remain inside the workspace",
      status: 400,
    };
  }
  // L-PATH-ENOENT: containment-pass but missing FS root → 400 (not 500).
  if (!existsSync(/* turbopackIgnore: true */ root)) {
    return {
      ok: false,
      error: `Path does not exist inside the workspace: ${root}`,
      status: 400,
    };
  }
  return { ok: true, root };
}

export function resolveCollectors(
  collectors: string[] | string | undefined,
  defaults: readonly string[],
): { ok: true; ids: string[] } | { ok: false; error: string; status: 400 } {
  let ids: string[];
  if (collectors === undefined) {
    ids = [...defaults];
  } else if (typeof collectors === "string") {
    ids = collectors
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  } else {
    ids = collectors.map((s) => String(s).trim()).filter(Boolean);
  }
  if (ids.length === 0) {
    return {
      ok: false,
      error:
        "Invalid collectors: empty list. Provide registered collector ids or omit for defaults.",
      status: 400,
    };
  }
  const registered = new Set(listCollectors().map((c) => c.id));
  const unknown = [...new Set(ids.filter((id) => !registered.has(id)))];
  if (unknown.length > 0) {
    return {
      ok: false,
      error: `Unknown collectors id(s): ${unknown.join(", ")}. Registered: ${[...registered].sort().join(", ")}`,
      status: 400,
    };
  }
  return { ok: true, ids };
}

export function resolveRiskPosture(raw: string | undefined): {
  ok: true;
  riskPosture: RiskPosture;
} | { ok: false; error: string; status: 400 } {
  try {
    return { ok: true, riskPosture: parseRiskPosture(raw) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : String(err),
      status: 400,
    };
  }
}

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

/** Occurrence-local invent negation for API free-text (banner/limitation). */
function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const beforeNear = note.slice(Math.max(0, matchIndex - 64), matchIndex);
  // Allow a few bridging words: "does not emit X", "never claims X".
  if (
    /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|do(?:es)?\s+not\s+|not-|(?:≠|!=)\s*)(?:[\w/-]+\s+){0,4}$/i.test(
      beforeNear,
    )
  ) {
    return true;
  }
  const beforeWide = note.slice(Math.max(0, matchIndex - 160), matchIndex);
  if (/\bdo\s+not\s+declare\b[\s\S]*$/i.test(beforeWide)) {
    return true;
  }
  // Trailing denial: "CONTINUOUS_INGESTION_READY — never claimed by this surface."
  const after = note.slice(matchIndex, matchIndex + 96);
  return /\b(?:—|-)?\s*never\s+claimed\b/i.test(after);
}

function hasUnnegatedInventMatch(note: string, pattern: RegExp): boolean {
  // Walk successive matches without `new RegExp(pattern.source)` (Semgrep
  // detect-non-literal-regexp). Callers pass compile-time literal patterns.
  let searchFrom = 0;
  while (searchFrom <= note.length) {
    const slice = note.slice(searchFrom);
    const match = slice.match(pattern);
    if (!match || match.index === undefined) return false;
    const absIndex = searchFrom + match.index;
    if (!matchLocallyNegated(note, absIndex)) return true;
    searchFrom = absIndex + Math.max(match[0].length, 1);
  }
  return false;
}

/**
 * L-API-INVENT-SOT / L-API-VOCAB-INVENT-01 — true when API free-text invents
 * READY / CONFIRMED / execution / dual-inventory merge / live estate.
 */
export function noteClaimsDiscoveryApiInvent(note: string): boolean {
  return (
    hasUnnegatedInventMatch(note, /\bCONTINUOUS_INGESTION_READY\b/i) ||
    hasUnnegatedInventMatch(note, /\borg(?:anizational)?\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\bpromotes?\s+to\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Pp]lanning\s+(?:equals|implies)\s+execution\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+(?:Model\s+A\/B\s+)?(?:dual\s+)?inventor(?:y|ies)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+is\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\bCONFIRMED\s+by\s+org\b/i) ||
    hasUnnegatedInventMatch(note, /\borganizationally\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bproduction\s+orchestration\s+complete\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\breassessment\s+implies\s+continuous\s+ingestion\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\blive\s+estate\s+complete\b/i) ||
    // L-API-VOCAB-INVENT-02: CYCLE-038 residual paraphrases.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+ready(?:\s+now)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+readiness\s+now\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bingestion\s+is\s+continuously\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\borg\s+is\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\bCONFIRMED\s+organizationally\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Pp]lanning\s+(?:=|means)\s+execution\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s+and\s+B\s+inventor(?:y|ies)\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\blive\s+estate\s+is\s+complete\b/i) ||
    // L-API-VOCAB-INVENT-03: CYCLE-040 residual paraphrases.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+is\s+now\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s*(?:&|and)\s*B\s+inventor(?:y|ies)\b/i,
    ) ||
    // L-API-VOCAB-INVENT-04: continuous ingestion is already ready.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+is\s+already\s+ready\b/i,
    ) ||
    // L-API-VOCAB-INVENT-05: still/remains/got/shall be ready · Merges Model A with B.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:is\s+still|remains|got|shall\s+be)\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s+with\s+B\s+inventor(?:y|ies)\b/i,
    ) ||
    // L-API-VOCAB-INVENT-06: becomes/stays/proves/must be ready · Merges Model A plus B.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:becomes|stays|proves|must\s+be)\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s+plus\s+B\s+inventor(?:y|ies)\b/i,
    ) ||
    // L-API-VOCAB-INVENT-07: turns into/will remain/already stays/is sure to be · Merges Model A alongside B.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:turns\s+into|will\s+remain|already\s+stays|is\s+sure\s+to\s+be)\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s+alongside\s+B\s+inventor(?:y|ies)\b/i,
    ) ||
    // L-API-VOCAB-INVENT-08: ends up/has become/proves to be/will stay · Merges Model A beside|next to B.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:ends\s+up|has\s+become|proves\s+to\s+be|will\s+stay)\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s+(?:beside|next\s+to)\s+B\s+inventor(?:y|ies)\b/i,
    ) ||
    // L-API-VOCAB-INVENT-09: comes out/turns out/finishes as/shall stay · Merges Model A against|versus B.
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+ready\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s+(?:against|versus)\s+B\s+inventor(?:y|ies)\b/i,
    )
  );
}

export type DiscoveryHonestyApiTextSurface = {
  honestyBanners?: string[];
  limitations?: string[];
  note?: string;
};

/** Fail-closed: discovery honesty API must not invent READY/CONFIRMED free-text. */
export function assertDiscoveryHonestyApiTexts(
  surface: DiscoveryHonestyApiTextSurface,
): void {
  const keys = Object.keys(surface) as (keyof DiscoveryHonestyApiTextSurface)[];
  // L-API-INVENT-SOT soft-omit
  if (keys.length === 0) {
    throw new Error(
      "Discovery honesty API: empty surface soft-omits invent text flags",
    );
  }
  const texts = [
    ...(surface.honestyBanners ?? []),
    ...(surface.limitations ?? []),
    surface.note,
  ];
  for (const text of texts) {
    if (!text) continue;
    if (noteClaimsDiscoveryApiInvent(text)) {
      throw new Error(`Discovery honesty API invent text: ${text}`);
    }
  }
}

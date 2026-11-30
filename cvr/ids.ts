/**
 * Stable CVR identifiers. Never regenerate for an existing persisted record.
 */
import { createHash, randomUUID } from "node:crypto";

const PREFIX = {
  case: "cvr-case",
  disclosure: "cvr-disc",
  claim: "cvr-claim",
  research: "cvr-ra",
  scope: "cvr-scope",
  exposure: "cvr-exp",
  risk: "cvr-risk",
  recommendation: "cvr-rec",
  plan: "cvr-plan",
  operation: "cvr-op",
  validation: "cvr-val",
  history: "cvr-hist",
} as const;

export type CvrIdKind = keyof typeof PREFIX;

/** Test helper: fixed UUID-shaped token from a seed (not a security claim). */
export function deterministicToken(seed: string): string {
  return createHash("sha256").update(seed).digest("hex").slice(0, 32);
}

export function newCvrId(kind: CvrIdKind, options?: { seed?: string }): string {
  const token = options?.seed ? deterministicToken(options.seed) : randomUUID().replace(/-/g, "");
  return `${PREFIX[kind]}-${token}`;
}

export function contentSha256(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

export function canonicalJson(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value as object).sort()) {
      out[key] = sortKeys((value as Record<string, unknown>)[key]);
    }
    return out;
  }
  return value;
}

export function digestCanonical(value: unknown): string {
  return contentSha256(canonicalJson(value));
}

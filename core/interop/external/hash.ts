/**
 * Evidence hash conventions (explicit, non-ambiguous).
 *
 * 1. rawFileSha256 — SHA-256 over the exact UTF-8 bytes of the written file.
 * 2. canonicalContentSha256 — SHA-256 over stable-sorted JSON of the object
 *    with hash fields omitted (contentSha256 / hashMetadata.digests excluded).
 *
 * Manifest `artifactHashes` MUST use rawFileSha256.
 * Report `contentSha256` MUST use canonicalContentSha256 of the body.
 *
 * Verifiers must never silently regenerate artifacts to make hashes pass.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export const HASH_ALGORITHM = "SHA-256" as const;

export type HashScope = "raw-file" | "canonical-json-excluding-digests";

export interface HashMetadata {
  algorithm: typeof HASH_ALGORITHM;
  /** Digests keyed by scope. */
  digests: {
    /** Present on on-disk sibling verification via manifest.artifactHashes. */
    rawFileSha256?: string;
    /** Binding digest for structured report body (excludes digest fields). */
    canonicalContentSha256: string;
  };
  scopes: {
    rawFile: HashScope;
    canonicalContent: HashScope;
  };
}

export function sha256Hex(data: Buffer | string): string {
  return createHash("sha256").update(data).digest("hex");
}

export function stableStringify(value: unknown): string {
  return JSON.stringify(sortKeys(value));
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(value as object).sort()) {
      out[k] = sortKeys((value as Record<string, unknown>)[k]);
    }
    return out;
  }
  return value;
}

const DIGEST_KEYS = new Set([
  "contentSha256",
  "hashMetadata",
  "rawFileSha256",
  "canonicalContentSha256",
]);

/** Strip digest-bearing fields before canonical hashing. */
export function stripDigestFields<T extends Record<string, unknown>>(
  obj: T,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (DIGEST_KEYS.has(k)) continue;
    out[k] = v;
  }
  return out;
}

export function canonicalContentSha256(obj: Record<string, unknown>): string {
  return sha256Hex(stableStringify(stripDigestFields(obj)));
}

export function rawFileSha256FromPath(filePath: string): string {
  return sha256Hex(readFileSync(filePath));
}

export function rawFileSha256FromBytes(bytes: Buffer | string): string {
  return sha256Hex(bytes);
}

export function buildHashMetadata(canonicalContentSha256Value: string): HashMetadata {
  return {
    algorithm: HASH_ALGORITHM,
    digests: {
      canonicalContentSha256: canonicalContentSha256Value,
    },
    scopes: {
      rawFile: "raw-file",
      canonicalContent: "canonical-json-excluding-digests",
    },
  };
}

export function attachCanonicalDigest<T extends Record<string, unknown>>(
  body: T,
): T & { contentSha256: string; hashMetadata: HashMetadata } {
  const digest = canonicalContentSha256(body as Record<string, unknown>);
  return {
    ...body,
    contentSha256: digest,
    hashMetadata: buildHashMetadata(digest),
  };
}

/** Verify canonical digest; returns mismatch detail — never mutates the file. */
export function verifyCanonicalContentDigest(obj: {
  contentSha256?: string;
  hashMetadata?: HashMetadata;
}): { ok: boolean; expected: string; declared: string; detail: string } {
  const expected = canonicalContentSha256(obj as Record<string, unknown>);
  const declared = obj.contentSha256 ?? "";
  const metaOk =
    !obj.hashMetadata ||
    (obj.hashMetadata.algorithm === HASH_ALGORITHM &&
      obj.hashMetadata.digests.canonicalContentSha256 === declared);
  const ok = declared === expected && metaOk;
  return {
    ok,
    expected,
    declared,
    detail: ok
      ? `canonicalContentSha256 ok (${declared.slice(0, 16)})`
      : `canonical mismatch declared=${declared.slice(0, 16)} expected=${expected.slice(0, 16)} metaOk=${metaOk}`,
  };
}

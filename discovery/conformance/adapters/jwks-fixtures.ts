/**
 * CRI-DISCOVERY-JWKS-01 — local-only JWKS fixtures and canary constants.
 * Private canaries exist only to prove non-emission (J4 / AC-JWKS-15).
 */

import { writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

/** Private `d` canary substring — must never appear on C6 surfaces. */
export const CANARY_JWKS_D_DO_NOT_EMIT = "CANARY_JWKS_D_DO_NOT_EMIT";

/** Symmetric `k` canary — must never appear on C6 surfaces. */
export const CANARY_JWKS_K_DO_NOT_EMIT = "CANARY_JWKS_K_DO_NOT_EMIT";

/** Tiny public RSA modulus/exponent (base64url) for budget stubs. */
export const TINY_RSA_N =
  "sXZX5oFJ3XcMveFz9M2xqJ3kQn5kYw0pH7kqYw0pH7kqYw0pH7kqYw0pH7k";
export const TINY_RSA_E = "AQAB";

export function writeJwks(filePath: string, body: unknown): string {
  mkdirSync(path.dirname(filePath), { recursive: true });
  const text = typeof body === "string" ? body : JSON.stringify(body);
  writeFileSync(filePath, text, "utf8");
  return filePath;
}

export function publicRsaJwk(overrides: Record<string, unknown> = {}) {
  return {
    kty: "RSA",
    kid: "rsa-pub-1",
    alg: "RS256",
    use: "sig",
    n: TINY_RSA_N,
    e: TINY_RSA_E,
    ...overrides,
  };
}

export function publicEcJwk(overrides: Record<string, unknown> = {}) {
  return {
    kty: "EC",
    kid: "ec-pub-1",
    alg: "ES256",
    crv: "P-256",
    x: "MKBCTNIcKUSDii11ySs3526iDZ8AiTo7Tu6KPAqv7D4",
    y: "4Etl6SRW2YiLUrN5vfvVHuhp7x8PxltmWWlbbM4IFyM",
    ...overrides,
  };
}

export function publicOkpJwk(overrides: Record<string, unknown> = {}) {
  return {
    kty: "OKP",
    kid: "okp-pub-1",
    alg: "EdDSA",
    crv: "Ed25519",
    x: "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo",
    ...overrides,
  };
}

export function privateRsaJwk(overrides: Record<string, unknown> = {}) {
  return {
    ...publicRsaJwk({ kid: "rsa-priv-1" }),
    d: CANARY_JWKS_D_DO_NOT_EMIT,
    ...overrides,
  };
}

export function octJwk(overrides: Record<string, unknown> = {}) {
  return {
    kty: "oct",
    kid: "oct-1",
    alg: "HS256",
    k: CANARY_JWKS_K_DO_NOT_EMIT,
    ...overrides,
  };
}

export function publicOnlyJwks() {
  return { keys: [publicRsaJwk()] };
}

export function ecOkpJwks() {
  return { keys: [publicEcJwk(), publicOkpJwk()] };
}

export function mixedPublicPrivateJwks() {
  return { keys: [publicRsaJwk(), privateRsaJwk()] };
}

export function privateOnlyJwks() {
  return { keys: [privateRsaJwk(), octJwk()] };
}

/** 257 minimal public RSA stubs → KEYS_BUDGET. */
export function keysBudgetBombJwks(count = 257) {
  return {
    keys: Array.from({ length: count }, (_, i) =>
      publicRsaJwk({ kid: `k${i}`, n: TINY_RSA_N, e: TINY_RSA_E }),
    ),
  };
}

/** Nesting depth 17 object chain → NESTING_BUDGET. */
export function nestingBombJson(depth = 17): string {
  let s = '"leaf"';
  for (let i = 0; i < depth; i++) s = `{"a":${s}}`;
  return s;
}

/** Single string field of utf8Len bytes inside otherwise-valid JWK. */
export function stringBudgetBombJwks(utf8Len = 65_537): string {
  const oversized = "A".repeat(utf8Len);
  return JSON.stringify({
    keys: [publicRsaJwk({ n: oversized })],
  });
}

/** Huge flat object → PARSE_BUDGET (>50_000 nodes). */
export function nodeBudgetBombJson(props = 25_001): string {
  // root object (1) + each key string + each number ≈ 2*props + 1 nodes when walked;
  // use props such that total nodes > 50_000: props=25001 → ~50003 nodes.
  const parts: string[] = [];
  for (let i = 0; i < props; i++) parts.push(`"p${i}":1`);
  return `{${parts.join(",")}}`;
}

/**
 * CRI-DISCOVERY-JWKS-01 Phase B — pinned JWKS / JWK parse path.
 *
 * Parse pin (AC-JWKS-20 / gate §6):
 *   Platform-independent recursive-descent JSON walk in this module only
 *   (no `JSON.parse` merge path, no `jose` / CVR remote JWKS client).
 *   Public-field allowlist + private-field refuse (J1–J8). Never emits `d`/`k`/CRT.
 *
 * Budgets: gate IR-O4 B1–B7 (file size enforced by safe-fs before entry).
 */

import { createHash, X509Certificate } from "node:crypto";
import { extractSignatureAlgorithm } from "./certificates";

/** Exact IR-O4 / Phase B gate §4 budgets. */
export const JWKS_PARSE_BUDGETS = {
  maxKeyCount: 256,
  maxNestingDepth: 16,
  maxStringUtf8Bytes: 65_536,
  maxDecodeBytes: 4_000_000,
  maxParsedNodes: 50_000,
  maxDecodeMs: 2_000,
} as const;

const PUBLIC_FIELDS = new Set([
  "kty",
  "kid",
  "use",
  "key_ops",
  "alg",
  "x5t",
  "x5t#S256",
  "x5c",
  "x5u",
  "n",
  "e",
  "crv",
  "x",
  "y",
]);

const PRIVATE_FIELDS = new Set([
  "d",
  "p",
  "q",
  "dp",
  "dq",
  "qi",
  "oth",
  "k",
]);

const POLLUTION_KEYS = new Set(["__proto__", "constructor", "prototype"]);

export type JwksX5cLeafMeta = {
  fingerprintSha256: string;
  subject?: string;
  issuer?: string;
  serialNumber?: string;
  validFrom?: string;
  validTo?: string;
  publicKeyAlgorithm?: string;
  signatureAlgorithm?: string;
  keySize?: number;
};

export type PublicJwkObservation = {
  kty: string;
  kid?: string;
  use?: string;
  keyOps?: string[];
  alg?: string;
  algKtyMismatch: boolean;
  crv?: string;
  /** RSA modulus bit length when computable from public `n`. */
  keySize?: number;
  /** RFC 7638 SHA-256 thumbprint (base64url), when computable. */
  jwkThumbprint?: string;
  x5u?: string;
  x5cCount?: number;
  x5cLeaf?: JwksX5cLeafMeta;
  /** Fingerprint-first: do not echo raw `n`/`x`/`y` on the observation surface. */
};

export type JwksParseSuccess = {
  ok: true;
  form: "jwks" | "single-jwk";
  publicKeys: PublicJwkObservation[];
  refusedPrivateCount: number;
  refusedOctCount: number;
  unsupportedKtyCount: number;
  refusedKids: string[];
};

export type JwksParseFailure = {
  ok: false;
  code: string;
  message: string;
};

export type JwksParseResult = JwksParseSuccess | JwksParseFailure;

class BudgetError extends Error {
  constructor(readonly code: string, message: string) {
    super(message);
    this.name = "BudgetError";
  }
}

function utf8ByteLength(s: string): number {
  return Buffer.byteLength(s, "utf8");
}

function base64UrlToBuffer(s: string): Buffer {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad;
  return Buffer.from(b64, "base64");
}

function bufferToBase64Url(buf: Buffer): string {
  return buf
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

/** RFC 7638 canonical JSON: lexicographic keys, no whitespace. */
function rfc7638Canonical(members: Record<string, string>): string {
  const keys = Object.keys(members).sort();
  return `{${keys.map((k) => `"${k}":"${members[k]}"`).join(",")}}`;
}

function computeJwkThumbprint(
  kty: string,
  fields: Record<string, string | undefined>,
): string | undefined {
  let members: Record<string, string> | undefined;
  if (kty === "RSA" && fields.n && fields.e) {
    members = { e: fields.e, kty: "RSA", n: fields.n };
  } else if (kty === "EC" && fields.crv && fields.x && fields.y) {
    members = { crv: fields.crv, kty: "EC", x: fields.x, y: fields.y };
  } else if (kty === "OKP" && fields.crv && fields.x) {
    members = { crv: fields.crv, kty: "OKP", x: fields.x };
  }
  if (!members) return undefined;
  const digest = createHash("sha256")
    .update(rfc7638Canonical(members), "utf8")
    .digest();
  return bufferToBase64Url(digest);
}

function rsaModulusBits(nB64url: string, decodeBudget: { used: number }): number | undefined {
  try {
    const buf = base64UrlToBuffer(nB64url);
    decodeBudget.used += buf.byteLength;
    if (decodeBudget.used > JWKS_PARSE_BUDGETS.maxDecodeBytes) {
      throw new BudgetError("DECODE_TOO_LARGE", "decoded material exceeds budget");
    }
    if (buf.byteLength === 0) return undefined;
    let bits = buf.byteLength * 8;
    // Trim leading zero bits for honesty on bit length.
    for (let i = 0; i < 8; i++) {
      if ((buf[0]! & (0x80 >> i)) !== 0) break;
      bits--;
    }
    return bits > 0 ? bits : undefined;
  } catch (err) {
    if (err instanceof BudgetError) throw err;
    return undefined;
  }
}

function algCompatible(alg: string | undefined, kty: string, crv?: string): boolean {
  if (!alg || alg === "none") return true; // declared; no upgrade — mismatch only for conflicting pairs
  const a = alg.toUpperCase();
  if (a === "NONE") return true;
  if (/^RS\d+$/.test(a) || /^PS\d+$/.test(a)) return kty === "RSA";
  if (/^ES\d+$/.test(a)) return kty === "EC";
  if (a === "EDDSA") return kty === "OKP";
  if (a.startsWith("ECDH")) return kty === "EC" || kty === "OKP";
  // Unknown alg: record as declared; structural kty still emitted (no invent).
  void crv;
  return true;
}

type ParseCtx = {
  i: number;
  src: string;
  nodes: number;
  startedAt: number;
  decodeUsed: { used: number };
};

function checkTime(ctx: ParseCtx): void {
  if (Date.now() - ctx.startedAt > JWKS_PARSE_BUDGETS.maxDecodeMs) {
    throw new BudgetError("PARSE_TIMEOUT", "JWKS parse exceeded wall-time budget");
  }
}

function bumpNode(ctx: ParseCtx): void {
  checkTime(ctx);
  ctx.nodes++;
  if (ctx.nodes > JWKS_PARSE_BUDGETS.maxParsedNodes) {
    throw new BudgetError("PARSE_BUDGET", "parsed JSON node count exceeds budget");
  }
}

function skipWs(ctx: ParseCtx): void {
  const s = ctx.src;
  while (ctx.i < s.length) {
    const c = s.charCodeAt(ctx.i);
    if (c === 32 || c === 9 || c === 10 || c === 13) ctx.i++;
    else break;
  }
}

function parseString(ctx: ParseCtx): string {
  bumpNode(ctx);
  if (ctx.src[ctx.i] !== '"') {
    throw new BudgetError("MALFORMED_JWKS", "expected string");
  }
  ctx.i++;
  let out = "";
  const s = ctx.src;
  while (ctx.i < s.length) {
    const ch = s[ctx.i]!;
    if (ch === '"') {
      ctx.i++;
      if (utf8ByteLength(out) > JWKS_PARSE_BUDGETS.maxStringUtf8Bytes) {
        throw new BudgetError("STRING_BUDGET", "JSON string exceeds UTF-8 byte budget");
      }
      return out;
    }
    if (ch === "\\") {
      ctx.i++;
      if (ctx.i >= s.length) {
        throw new BudgetError("MALFORMED_JWKS", "truncated string escape");
      }
      const esc = s[ctx.i]!;
      ctx.i++;
      switch (esc) {
        case '"':
        case "\\":
        case "/":
          out += esc;
          break;
        case "b":
          out += "\b";
          break;
        case "f":
          out += "\f";
          break;
        case "n":
          out += "\n";
          break;
        case "r":
          out += "\r";
          break;
        case "t":
          out += "\t";
          break;
        case "u": {
          const hex = s.slice(ctx.i, ctx.i + 4);
          if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
            throw new BudgetError("MALFORMED_JWKS", "bad unicode escape");
          }
          out += String.fromCharCode(parseInt(hex, 16));
          ctx.i += 4;
          break;
        }
        default:
          throw new BudgetError("MALFORMED_JWKS", "invalid escape");
      }
    } else {
      // Reject control chars roughly (JSON forbids unescaped controls).
      const code = ch.charCodeAt(0);
      if (code < 0x20) {
        throw new BudgetError("MALFORMED_JWKS", "unescaped control in string");
      }
      out += ch;
      ctx.i++;
    }
    if (utf8ByteLength(out) > JWKS_PARSE_BUDGETS.maxStringUtf8Bytes) {
      throw new BudgetError("STRING_BUDGET", "JSON string exceeds UTF-8 byte budget");
    }
  }
  throw new BudgetError("MALFORMED_JWKS", "unterminated string");
}

function parseNumber(ctx: ParseCtx): number {
  bumpNode(ctx);
  const start = ctx.i;
  const s = ctx.src;
  if (s[ctx.i] === "-") ctx.i++;
  if (ctx.i >= s.length || (s[ctx.i]! < "0" || s[ctx.i]! > "9")) {
    throw new BudgetError("MALFORMED_JWKS", "invalid number");
  }
  if (s[ctx.i] === "0") {
    ctx.i++;
  } else {
    while (ctx.i < s.length && s[ctx.i]! >= "0" && s[ctx.i]! <= "9") ctx.i++;
  }
  if (s[ctx.i] === ".") {
    ctx.i++;
    if (ctx.i >= s.length || s[ctx.i]! < "0" || s[ctx.i]! > "9") {
      throw new BudgetError("MALFORMED_JWKS", "invalid fraction");
    }
    while (ctx.i < s.length && s[ctx.i]! >= "0" && s[ctx.i]! <= "9") ctx.i++;
  }
  if (s[ctx.i] === "e" || s[ctx.i] === "E") {
    ctx.i++;
    if (s[ctx.i] === "+" || s[ctx.i] === "-") ctx.i++;
    if (ctx.i >= s.length || s[ctx.i]! < "0" || s[ctx.i]! > "9") {
      throw new BudgetError("MALFORMED_JWKS", "invalid exponent");
    }
    while (ctx.i < s.length && s[ctx.i]! >= "0" && s[ctx.i]! <= "9") ctx.i++;
  }
  const num = Number(s.slice(start, ctx.i));
  if (!Number.isFinite(num)) {
    throw new BudgetError("MALFORMED_JWKS", "non-finite number");
  }
  return num;
}

function parseLiteral(ctx: ParseCtx, lit: string, value: unknown): unknown {
  bumpNode(ctx);
  if (ctx.src.slice(ctx.i, ctx.i + lit.length) !== lit) {
    throw new BudgetError("MALFORMED_JWKS", `expected ${lit}`);
  }
  ctx.i += lit.length;
  return value;
}

function parseValue(ctx: ParseCtx, depth: number): unknown {
  if (depth > JWKS_PARSE_BUDGETS.maxNestingDepth) {
    throw new BudgetError("NESTING_BUDGET", "JSON nesting exceeds budget");
  }
  skipWs(ctx);
  if (ctx.i >= ctx.src.length) {
    throw new BudgetError("MALFORMED_JWKS", "unexpected end of input");
  }
  const c = ctx.src[ctx.i]!;
  if (c === "{") return parseObject(ctx, depth);
  if (c === "[") return parseArray(ctx, depth);
  if (c === '"') return parseString(ctx);
  if (c === "-" || (c >= "0" && c <= "9")) return parseNumber(ctx);
  if (c === "t") return parseLiteral(ctx, "true", true);
  if (c === "f") return parseLiteral(ctx, "false", false);
  if (c === "n") return parseLiteral(ctx, "null", null);
  throw new BudgetError("MALFORMED_JWKS", "unexpected token");
}

function parseArray(ctx: ParseCtx, depth: number): unknown[] {
  bumpNode(ctx);
  if (ctx.src[ctx.i] !== "[") {
    throw new BudgetError("MALFORMED_JWKS", "expected array");
  }
  ctx.i++;
  skipWs(ctx);
  const out: unknown[] = [];
  if (ctx.src[ctx.i] === "]") {
    ctx.i++;
    return out;
  }
  while (true) {
    out.push(parseValue(ctx, depth + 1));
    skipWs(ctx);
    if (ctx.src[ctx.i] === "]") {
      ctx.i++;
      return out;
    }
    if (ctx.src[ctx.i] !== ",") {
      throw new BudgetError("MALFORMED_JWKS", "expected comma in array");
    }
    ctx.i++;
    skipWs(ctx);
  }
}

function parseObject(ctx: ParseCtx, depth: number): Record<string, unknown> {
  bumpNode(ctx);
  if (ctx.src[ctx.i] !== "{") {
    throw new BudgetError("MALFORMED_JWKS", "expected object");
  }
  ctx.i++;
  skipWs(ctx);
  const out: Record<string, unknown> = Object.create(null);
  if (ctx.src[ctx.i] === "}") {
    ctx.i++;
    return out;
  }
  while (true) {
    skipWs(ctx);
    if (ctx.src[ctx.i] !== '"') {
      throw new BudgetError("MALFORMED_JWKS", "expected object key");
    }
    const key = parseString(ctx);
    if (POLLUTION_KEYS.has(key)) {
      throw new BudgetError(
        "POLLUTION_REFUSED",
        "prototype-pollution key refused in JWKS JSON",
      );
    }
    skipWs(ctx);
    if (ctx.src[ctx.i] !== ":") {
      throw new BudgetError("MALFORMED_JWKS", "expected colon");
    }
    ctx.i++;
    const value = parseValue(ctx, depth + 1);
    // First-key-wins for duplicates — documented; prevents last-key private smuggle.
    if (!Object.prototype.hasOwnProperty.call(out, key)) {
      out[key] = value;
    }
    skipWs(ctx);
    if (ctx.src[ctx.i] === "}") {
      ctx.i++;
      return out;
    }
    if (ctx.src[ctx.i] !== ",") {
      throw new BudgetError("MALFORMED_JWKS", "expected comma in object");
    }
    ctx.i++;
  }
}

function looksPrivateishKey(key: string): boolean {
  const k = key.toLowerCase();
  if (PRIVATE_FIELDS.has(key) || PRIVATE_FIELDS.has(k)) return true;
  return (
    k === "priv" ||
    k === "private" ||
    k === "secret" ||
    k === "password" ||
    k === "passphrase" ||
    k.includes("private") ||
    k.endsWith("_d") ||
    k.startsWith("priv")
  );
}

type MemberClass =
  | { kind: "public"; jwk: Record<string, unknown> }
  | { kind: "private"; kid?: string; reason: "private" | "oct" }
  | { kind: "unsupported"; kid?: string }
  | { kind: "ambiguous" };

function classifyMember(obj: Record<string, unknown>): MemberClass {
  const keys = Object.keys(obj);
  for (const key of keys) {
    if (POLLUTION_KEYS.has(key)) return { kind: "ambiguous" };
  }

  const kty = obj.kty;
  if (typeof kty !== "string" || kty.length === 0) {
    return { kind: "ambiguous" };
  }

  const kid = typeof obj.kid === "string" ? obj.kid : undefined;

  // Secret-bearing oct — refuse member; never emit k (IR-O1).
  // oct without k is incomplete secret-bearing — still refuse.
  if (kty === "oct") {
    return { kind: "private", kid, reason: "oct" };
  }

  // Known private fields present → private-bearing.
  for (const key of keys) {
    if (PRIVATE_FIELDS.has(key)) {
      return { kind: "private", kid, reason: "private" };
    }
  }

  // Ambiguity: unknown nested structures or private-looking keys.
  for (const key of keys) {
    if (PUBLIC_FIELDS.has(key) || PRIVATE_FIELDS.has(key)) continue;
    if (looksPrivateishKey(key)) return { kind: "ambiguous" };
    const v = obj[key];
    if (v !== null && typeof v === "object") {
      // Nested object/array extensions are not proven public-only.
      return { kind: "ambiguous" };
    }
  }

  if (kty !== "RSA" && kty !== "EC" && kty !== "OKP") {
    return { kind: "unsupported", kid };
  }

  // Structural public requirements.
  if (kty === "RSA" && (typeof obj.n !== "string" || typeof obj.e !== "string")) {
    return { kind: "ambiguous" };
  }
  if (
    kty === "EC" &&
    (typeof obj.crv !== "string" ||
      typeof obj.x !== "string" ||
      typeof obj.y !== "string")
  ) {
    return { kind: "ambiguous" };
  }
  if (
    kty === "OKP" &&
    (typeof obj.crv !== "string" || typeof obj.x !== "string")
  ) {
    return { kind: "ambiguous" };
  }

  // Validate known public field shapes (key_ops / x5c arrays of strings).
  if (obj.key_ops !== undefined) {
    if (!Array.isArray(obj.key_ops) || !obj.key_ops.every((x) => typeof x === "string")) {
      return { kind: "ambiguous" };
    }
  }
  if (obj.x5c !== undefined) {
    if (!Array.isArray(obj.x5c) || !obj.x5c.every((x) => typeof x === "string")) {
      return { kind: "ambiguous" };
    }
  }

  return { kind: "public", jwk: obj };
}

function parseX5cLeaf(
  b64: string,
  decodeBudget: { used: number },
  alreadyCharged = false,
): JwksX5cLeafMeta | undefined {
  try {
    const der = Buffer.from(b64, "base64");
    if (!alreadyCharged) {
      decodeBudget.used += der.byteLength;
      if (decodeBudget.used > JWKS_PARSE_BUDGETS.maxDecodeBytes) {
        throw new BudgetError("DECODE_TOO_LARGE", "decoded material exceeds budget");
      }
    }
    const cert = new X509Certificate(der);
    const fp = createHash("sha256").update(der).digest("hex");
    let publicKeyAlgorithm: string | undefined;
    let keySize: number | undefined;
    try {
      const pub = cert.publicKey;
      publicKeyAlgorithm =
        pub.asymmetricKeyType === "rsa"
          ? "RSA"
          : pub.asymmetricKeyType === "ec"
            ? `EC-${pub.asymmetricKeyDetails?.namedCurve ?? "unknown"}`
            : pub.asymmetricKeyType ?? undefined;
      keySize = pub.asymmetricKeyDetails?.modulusLength;
    } catch {
      /* leave undefined */
    }
    return {
      fingerprintSha256: fp,
      subject: cert.subject || undefined,
      issuer: cert.issuer || undefined,
      serialNumber: cert.serialNumber || undefined,
      validFrom: cert.validFrom || undefined,
      validTo: cert.validTo || undefined,
      publicKeyAlgorithm,
      signatureAlgorithm: extractSignatureAlgorithm(der),
      keySize,
    };
  } catch (err) {
    if (err instanceof BudgetError) throw err;
    return undefined;
  }
}

function toPublicObservation(
  jwk: Record<string, unknown>,
  decodeBudget: { used: number },
): PublicJwkObservation {
  const kty = jwk.kty as string;
  const alg = typeof jwk.alg === "string" ? jwk.alg : undefined;
  const crv = typeof jwk.crv === "string" ? jwk.crv : undefined;
  const n = typeof jwk.n === "string" ? jwk.n : undefined;
  const e = typeof jwk.e === "string" ? jwk.e : undefined;
  const x = typeof jwk.x === "string" ? jwk.x : undefined;
  const y = typeof jwk.y === "string" ? jwk.y : undefined;

  const mismatch = !algCompatible(alg, kty, crv);
  // alg=none: never treat as confidence upgrade (handled at collector band).

  let keySize: number | undefined;
  if (kty === "RSA" && n) {
    keySize = rsaModulusBits(n, decodeBudget);
  }

  const thumb = computeJwkThumbprint(kty, { n, e, crv, x, y });

  let x5cCount: number | undefined;
  let x5cLeaf: JwksX5cLeafMeta | undefined;
  if (Array.isArray(jwk.x5c)) {
    x5cCount = jwk.x5c.length;
    // Charge every x5c element toward decode budget (gate B5 aggregate), even
    // though MVP inventories leaf metadata only (IR-O3).
    for (let i = 0; i < jwk.x5c.length; i++) {
      const el = jwk.x5c[i];
      if (typeof el !== "string") continue;
      const der = Buffer.from(el, "base64");
      decodeBudget.used += der.byteLength;
      if (decodeBudget.used > JWKS_PARSE_BUDGETS.maxDecodeBytes) {
        throw new BudgetError("DECODE_TOO_LARGE", "decoded material exceeds budget");
      }
      if (i === 0) {
        x5cLeaf = parseX5cLeaf(el, decodeBudget, /* alreadyCharged */ true);
      }
    }
  }

  const keyOps = Array.isArray(jwk.key_ops)
    ? (jwk.key_ops as string[]).slice(0, 32)
    : undefined;

  return {
    kty,
    kid: typeof jwk.kid === "string" ? jwk.kid : undefined,
    use: typeof jwk.use === "string" ? jwk.use : undefined,
    keyOps,
    alg,
    algKtyMismatch: mismatch,
    crv,
    keySize,
    jwkThumbprint: thumb,
    x5u: typeof jwk.x5u === "string" ? jwk.x5u : undefined,
    x5cCount,
    x5cLeaf,
  };
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

/**
 * Parse UTF-8 JWKS / single-JWK text under IR-O4 budgets.
 * Caller must already enforce file-size (B1) via safe-fs.
 */
export function parseJwksPublicKeys(text: string): JwksParseResult {
  const startedAt = Date.now();
  const ctx: ParseCtx = {
    i: 0,
    src: text,
    nodes: 0,
    startedAt,
    decodeUsed: { used: 0 },
  };

  try {
    // Strip UTF-8 BOM if present.
    if (ctx.src.charCodeAt(0) === 0xfeff) {
      ctx.src = ctx.src.slice(1);
    }
    const root = parseValue(ctx, 1);
    skipWs(ctx);
    if (ctx.i < ctx.src.length) {
      return {
        ok: false,
        code: "MALFORMED_JWKS",
        message: "trailing data after JSON value",
      };
    }
    if (!isPlainObject(root)) {
      return {
        ok: false,
        code: "MALFORMED_JWKS",
        message: "JWKS root must be a JSON object",
      };
    }

    let form: "jwks" | "single-jwk";
    let members: Record<string, unknown>[];

    if (Object.prototype.hasOwnProperty.call(root, "keys")) {
      form = "jwks";
      const keys = root.keys;
      if (!Array.isArray(keys)) {
        return {
          ok: false,
          code: "MALFORMED_JWKS",
          message: "JWKS keys must be an array",
        };
      }
      if (keys.length > JWKS_PARSE_BUDGETS.maxKeyCount) {
        return {
          ok: false,
          code: "KEYS_BUDGET",
          message: `keys.length ${keys.length} exceeds budget ${JWKS_PARSE_BUDGETS.maxKeyCount}`,
        };
      }
      members = [];
      for (const item of keys) {
        if (!isPlainObject(item)) {
          return {
            ok: false,
            code: "AMBIGUOUS_JWK_STRUCTURE",
            message: "keys[] member is not a JWK object",
          };
        }
        members.push(item);
      }
    } else if (typeof root.kty === "string") {
      form = "single-jwk";
      members = [root];
    } else {
      return {
        ok: false,
        code: "MALFORMED_JWKS",
        message: "not a JWKS (keys[]) or single JWK (kty) object",
      };
    }

    const publicKeys: PublicJwkObservation[] = [];
    let refusedPrivateCount = 0;
    let refusedOctCount = 0;
    let unsupportedKtyCount = 0;
    const refusedKids: string[] = [];
    let ambiguous = false;

    for (const member of members) {
      checkTime(ctx);
      const cls = classifyMember(member);
      if (cls.kind === "ambiguous") {
        ambiguous = true;
        break;
      }
      if (cls.kind === "private") {
        if (cls.reason === "oct") refusedOctCount++;
        else refusedPrivateCount++;
        if (cls.kid && refusedKids.length < 32) refusedKids.push(cls.kid);
        continue;
      }
      if (cls.kind === "unsupported") {
        unsupportedKtyCount++;
        continue;
      }
      publicKeys.push(toPublicObservation(cls.jwk, ctx.decodeUsed));
    }

    if (ambiguous) {
      return {
        ok: false,
        code: "AMBIGUOUS_JWK_STRUCTURE",
        message:
          "JWK member could not be proven public-only — whole-file refuse",
      };
    }

    if (publicKeys.length === 0) {
      if (refusedPrivateCount + refusedOctCount > 0) {
        return {
          ok: false,
          code: "PRIVATE_JWK_MATERIAL_REFUSED",
          message: "no public JWK members — private/secret material refused",
        };
      }
      if (unsupportedKtyCount > 0) {
        return {
          ok: false,
          code: "NO_PUBLIC_JWK",
          message: "only unsupported kty members present",
        };
      }
      return {
        ok: false,
        code: "NO_PUBLIC_JWK",
        message: "empty keyset — no public JWK observations",
      };
    }

    return {
      ok: true,
      form,
      publicKeys,
      refusedPrivateCount,
      refusedOctCount,
      unsupportedKtyCount,
      refusedKids,
    };
  } catch (err) {
    if (err instanceof BudgetError) {
      return { ok: false, code: err.code, message: err.message };
    }
    return {
      ok: false,
      code: "MALFORMED_JWKS",
      message: "JWKS parse failed",
    };
  }
}

/** Content-sniff: true if text looks like JWKS or single JWK (cheap prefix check). */
export function looksLikeJwksOrJwk(text: string): boolean {
  const t = text.replace(/^\uFEFF/, "").trimStart();
  if (!t.startsWith("{")) return false;
  // Avoid full parse for non-candidates — still bounded by caller file size.
  return (
    /"keys"\s*:/.test(t.slice(0, 4096)) || /"kty"\s*:/.test(t.slice(0, 4096))
  );
}

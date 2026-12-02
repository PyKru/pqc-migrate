/**
 * Map local discovery/export vocabulary onto CycloneDX 1.6 JSON Schema enums.
 * Used so CBOM exports pass authoritative schema validation (ADV-DISC-008).
 */

export const CBOM_PRIMITIVES = [
  "drbg",
  "mac",
  "block-cipher",
  "stream-cipher",
  "signature",
  "hash",
  "pke",
  "xof",
  "kdf",
  "key-agree",
  "kem",
  "ae",
  "combiner",
  "other",
  "unknown",
] as const;

export type CbomPrimitive = (typeof CBOM_PRIMITIVES)[number];

export const CBOM_CRYPTO_FUNCTIONS = [
  "generate",
  "keygen",
  "encrypt",
  "decrypt",
  "digest",
  "tag",
  "keyderive",
  "sign",
  "verify",
  "encapsulate",
  "decapsulate",
  "other",
  "unknown",
] as const;

export type CbomCryptoFunction = (typeof CBOM_CRYPTO_FUNCTIONS)[number];

export const CBOM_PROTOCOL_TYPES = [
  "tls",
  "ssh",
  "ipsec",
  "ike",
  "sstp",
  "wpa",
  "other",
  "unknown",
] as const;

export type CbomProtocolType = (typeof CBOM_PROTOCOL_TYPES)[number];

const PRIMITIVE_SET = new Set<string>(CBOM_PRIMITIVES);
const FUNCTION_SET = new Set<string>(CBOM_CRYPTO_FUNCTIONS);
const PROTOCOL_SET = new Set<string>(CBOM_PROTOCOL_TYPES);

/**
 * Map algorithm name / family / legacy shorthand onto schema primitive enum.
 */
export function mapCbomPrimitive(raw: string | undefined | null): CbomPrimitive {
  if (!raw) return "unknown";
  const v = raw.trim().toLowerCase();
  if (PRIMITIVE_SET.has(v)) return v as CbomPrimitive;
  // Legacy shorthand from export.ts
  if (v === "sig") return "signature";
  if (v === "rsa" || v === "pke") return "pke";
  if (v.includes("ml-kem") || v.includes("kyber") || v === "kem") return "kem";
  if (v.includes("ml-dsa") || v.includes("dilithium")) return "signature";
  if (v.includes("slh-dsa") || v.includes("sphincs")) return "signature";
  if (
    v.includes("ecdsa") ||
    v.includes("ed25519") ||
    v.includes("ed448") ||
    v.includes("dsa")
  ) {
    return "signature";
  }
  if (v.includes("ecdh") || v.includes("x25519") || v.includes("x448")) {
    return "key-agree";
  }
  if (v === "ecc" || v.startsWith("ec-")) return "other";
  if (v.includes("aes") && (v.includes("gcm") || v.includes("ccm"))) return "ae";
  if (v.includes("aes") || v.includes("block")) return "block-cipher";
  if (v.includes("chacha") || v.includes("salsa")) return "stream-cipher";
  if (v.includes("hmac")) return "mac";
  if (v.includes("sha") || v.includes("hash") || v.includes("blake")) return "hash";
  if (v.includes("shake")) return "xof";
  if (v.includes("hkdf") || v.includes("pbkdf") || v.includes("kdf")) return "kdf";
  if (v.includes("rsa")) return "pke";
  if (v.includes("oaep")) return "pke";
  return "other";
}

const ROLE_TO_FUNCTION: Record<string, CbomCryptoFunction> = {
  "digital-signature": "sign",
  sign: "sign",
  verify: "verify",
  "key-encapsulation": "encapsulate",
  encapsulate: "encapsulate",
  decapsulate: "decapsulate",
  "key-establishment": "other",
  "key-agreement": "other",
  "key-derivation": "keyderive",
  keyderive: "keyderive",
  "bulk-encryption": "encrypt",
  encrypt: "encrypt",
  decrypt: "decrypt",
  hashing: "digest",
  digest: "digest",
  "ssh-authentication": "other",
  "certificate-authentication": "verify",
  tls: "other",
  generate: "generate",
  keygen: "keygen",
  tag: "tag",
  unknown: "unknown",
  other: "other",
};

/**
 * Map local roles / purposes onto schema cryptoFunctions enums.
 * Non-mappable values become "other"; empty input yields undefined (omit field).
 */
export function mapCbomCryptoFunctions(
  values: readonly string[] | undefined | null,
): CbomCryptoFunction[] | undefined {
  if (!values || values.length === 0) return undefined;
  const out: CbomCryptoFunction[] = [];
  const seen = new Set<string>();
  for (const raw of values) {
    const key = raw.trim().toLowerCase();
    if (!key) continue;
    let mapped: CbomCryptoFunction;
    if (FUNCTION_SET.has(key)) {
      mapped = key as CbomCryptoFunction;
    } else if (ROLE_TO_FUNCTION[key]) {
      mapped = ROLE_TO_FUNCTION[key]!;
    } else if (ROLE_TO_FUNCTION[raw.trim()]) {
      mapped = ROLE_TO_FUNCTION[raw.trim()]!;
    } else {
      mapped = "other";
    }
    if (!seen.has(mapped)) {
      seen.add(mapped);
      out.push(mapped);
    }
  }
  return out.length > 0 ? out : undefined;
}

/**
 * Map protocol label onto schema protocolProperties.type enum.
 */
export function mapCbomProtocolType(
  raw: string | undefined | null,
): CbomProtocolType {
  if (!raw) return "unknown";
  const v = raw.trim().toLowerCase();
  if (PROTOCOL_SET.has(v)) return v as CbomProtocolType;
  if (v.startsWith("tls") || v.includes("ssl")) return "tls";
  if (v.startsWith("ssh")) return "ssh";
  if (v.includes("ipsec")) return "ipsec";
  if (v.includes("ike")) return "ike";
  if (v.includes("wpa")) return "wpa";
  if (v.includes("sstp")) return "sstp";
  return "other";
}

/**
 * Stable bom-ref for an algorithm name used as a certificate signatureAlgorithmRef target.
 */
export function algorithmBomRef(algorithmName: string): string {
  const slug = algorithmName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `pqcmigrate:alg:${slug || "unknown"}`;
}

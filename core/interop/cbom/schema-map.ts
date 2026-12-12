/**
 * Map local discovery/export vocabulary onto CycloneDX JSON Schema enums.
 * Used so CBOM exports pass authoritative schema validation (ADV-DISC-008).
 * 1.7 adds algorithmFamily / ellipticCurve registries + key-wrap primitive
 * + expanded protocol types (schema pin 1.7.2).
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
  "key-wrap",
  "other",
  "unknown",
] as const;

export type CbomPrimitive = (typeof CBOM_PRIMITIVES)[number];

/** Primitives valid on CycloneDX 1.6 (no key-wrap). */
export const CBOM_PRIMITIVES_1_6 = CBOM_PRIMITIVES.filter(
  (p) => p !== "key-wrap",
) as readonly Exclude<CbomPrimitive, "key-wrap">[];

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

export const CBOM_PROTOCOL_TYPES_1_6 = [
  "tls",
  "ssh",
  "ipsec",
  "ike",
  "sstp",
  "wpa",
  "other",
  "unknown",
] as const;

export const CBOM_PROTOCOL_TYPES = [
  ...CBOM_PROTOCOL_TYPES_1_6,
  "dtls",
  "quic",
  "eap-aka",
  "eap-aka-prime",
  "prins",
  "5g-aka",
] as const;

export type CbomProtocolType = (typeof CBOM_PROTOCOL_TYPES)[number];

/** @deprecated Use CBOM_PROTOCOL_TYPES (1.7-aware) */
export const CBOM_PROTOCOL_TYPES_LEGACY = CBOM_PROTOCOL_TYPES_1_6;

const PRIMITIVE_SET = new Set<string>(CBOM_PRIMITIVES);
const PRIMITIVE_1_6_SET = new Set<string>(CBOM_PRIMITIVES_1_6);
const FUNCTION_SET = new Set<string>(CBOM_CRYPTO_FUNCTIONS);
const PROTOCOL_SET = new Set<string>(CBOM_PROTOCOL_TYPES);
const PROTOCOL_1_6_SET = new Set<string>(CBOM_PROTOCOL_TYPES_1_6);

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
    v.includes("eddsa") ||
    v.includes("dsa")
  ) {
    return "signature";
  }
  if (v.includes("ecdh") || v.includes("x25519") || v.includes("x448")) {
    return "key-agree";
  }
  if (v === "ecc" || v.startsWith("ec-")) return "other";
  if (v.includes("wrap") || v.includes("kwp") || v.includes("aes-kw")) {
    return "key-wrap";
  }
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

/** Downgrade 1.7-only primitives for 1.6 wire format. */
export function primitiveForSpecVersion(
  primitive: string | undefined,
  specVersion: "1.6" | "1.7",
): string | undefined {
  if (!primitive) return undefined;
  if (specVersion === "1.7") {
    return PRIMITIVE_SET.has(primitive) ? primitive : "other";
  }
  if (primitive === "key-wrap") return "other";
  return PRIMITIVE_1_6_SET.has(primitive) ? primitive : "other";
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
  if (v.startsWith("dtls")) return "dtls";
  if (v.startsWith("quic")) return "quic";
  if (v.startsWith("ssh")) return "ssh";
  if (v.includes("ipsec")) return "ipsec";
  if (v.includes("ike")) return "ike";
  if (v.includes("wpa")) return "wpa";
  if (v.includes("sstp")) return "sstp";
  if (v.includes("eap-aka-prime") || v.includes("eap_aka_prime")) {
    return "eap-aka-prime";
  }
  if (v.includes("eap-aka") || v.includes("eap_aka")) return "eap-aka";
  if (v.includes("5g-aka") || v.includes("5g_aka")) return "5g-aka";
  if (v.includes("prins")) return "prins";
  return "other";
}

/** Downgrade 1.7-only protocol types for 1.6 wire format. */
export function protocolTypeForSpecVersion(
  protocolType: string | undefined,
  specVersion: "1.6" | "1.7",
): string | undefined {
  if (!protocolType) return undefined;
  if (specVersion === "1.7") {
    return PROTOCOL_SET.has(protocolType) ? protocolType : "other";
  }
  if (PROTOCOL_1_6_SET.has(protocolType)) return protocolType;
  return "other";
}

/**
 * Map algorithm name onto CycloneDX 1.7 algorithmFamiliesEnum when confident.
 * Returns undefined when no registry match (omit field — do not invent).
 */
export function mapCbomAlgorithmFamily(
  raw: string | undefined | null,
): string | undefined {
  if (!raw) return undefined;
  const v = raw.trim();
  if (!v) return undefined;
  const lower = v.toLowerCase();

  // Exact / near-exact registry identifiers
  const direct: Record<string, string> = {
    aes: "AES",
    "3des": "3DES",
    des: "DES",
    chacha: "ChaCha",
    chacha20: "ChaCha20",
    salsa20: "Salsa20",
    poly1305: "Poly1305",
    hmac: "HMAC",
    hkdf: "HKDF",
    pbkdf2: "PBKDF2",
    argon2: "Argon2",
    bcrypt: "bcrypt",
    scrypt: "scrypt",
    ecdsa: "ECDSA",
    ecdh: "ECDH",
    ecies: "ECIES",
    eddsa: "EdDSA",
    dsa: "DSA",
    "ml-kem": "ML-KEM",
    kyber: "ML-KEM",
    "ml-dsa": "ML-DSA",
    dilithium: "ML-DSA",
    "slh-dsa": "SLH-DSA",
    sphincs: "SLH-DSA",
    xmss: "XMSS",
    lms: "LMS",
    blake2: "BLAKE2",
    blake3: "BLAKE3",
    md5: "MD5",
    "sha-1": "SHA-1",
    sha1: "SHA-1",
    "sha-2": "SHA-2",
    sha2: "SHA-2",
    "sha-3": "SHA-3",
    sha3: "SHA-3",
    sha256: "SHA-2",
    sha384: "SHA-2",
    sha512: "SHA-2",
    "sha-256": "SHA-2",
    "sha-384": "SHA-2",
    "sha-512": "SHA-2",
    hpke: "HPKE",
  };
  if (direct[lower]) return direct[lower];

  if (lower.includes("ml-kem") || lower.includes("kyber")) return "ML-KEM";
  if (lower.includes("ml-dsa") || lower.includes("dilithium")) return "ML-DSA";
  if (lower.includes("slh-dsa") || lower.includes("sphincs")) return "SLH-DSA";
  if (lower.includes("eddsa") || lower.includes("ed25519") || lower.includes("ed448")) {
    return "EdDSA";
  }
  if (lower.includes("ecdsa")) return "ECDSA";
  if (lower.includes("ecdh") || lower.includes("x25519") || lower.includes("x448")) {
    return "ECDH";
  }
  if (lower.includes("aes")) return "AES";
  if (lower.includes("chacha20")) return "ChaCha20";
  if (lower.includes("chacha")) return "ChaCha";
  if (lower.includes("hmac")) return "HMAC";
  if (lower.includes("hkdf")) return "HKDF";
  if (lower.includes("pbkdf2")) return "PBKDF2";
  if (lower.includes("sha3") || lower.includes("sha-3")) return "SHA-3";
  if (lower.includes("sha")) return "SHA-2";

  // RSA: prefer specific registry families when scheme hints exist
  if (lower.includes("rsa")) {
    if (lower.includes("pss")) return "RSASSA-PSS";
    if (lower.includes("oaep")) return "RSAES-OAEP";
    if (lower.includes("pkcs1") && (lower.includes("sign") || lower.includes("ssa"))) {
      return "RSASSA-PKCS1";
    }
    if (lower.includes("encrypt") || lower.includes("enc")) return "RSAES-PKCS1";
    // Signature is the common certificate / JWT case
    if (
      lower.includes("sign") ||
      lower.includes("sha") ||
      lower.includes("ssa") ||
      /^rsa[-_]?(\d+)?$/.test(lower)
    ) {
      return "RSASSA-PKCS1";
    }
    return "RSAES-PKCS1";
  }

  return undefined;
}

/**
 * Map curve / algorithm hints onto CycloneDX 1.7 ellipticCurvesEnum.
 * Returns undefined when no registry match.
 */
export function mapCbomEllipticCurve(
  raw: string | undefined | null,
): string | undefined {
  if (!raw) return undefined;
  const v = raw.trim();
  if (!v) return undefined;
  const lower = v.toLowerCase().replace(/_/g, "-");

  const direct: Record<string, string> = {
    "p-256": "nist/P-256",
    "p256": "nist/P-256",
    "secp256r1": "nist/P-256",
    "prime256v1": "nist/P-256",
    "nist/p-256": "nist/P-256",
    "p-384": "nist/P-384",
    "p384": "nist/P-384",
    "secp384r1": "nist/P-384",
    "nist/p-384": "nist/P-384",
    "p-521": "nist/P-521",
    "p521": "nist/P-521",
    "secp521r1": "nist/P-521",
    "nist/p-521": "nist/P-521",
    "secp256k1": "secg/secp256k1",
    "secg/secp256k1": "secg/secp256k1",
    ed25519: "other/Ed25519",
    "other/ed25519": "other/Ed25519",
    ed448: "other/Ed448",
    "other/ed448": "other/Ed448",
    x25519: "other/Curve25519",
    curve25519: "other/Curve25519",
    "other/curve25519": "other/Curve25519",
    x448: "other/Curve448",
    curve448: "other/Curve448",
    "other/curve448": "other/Curve448",
  };
  if (direct[lower]) return direct[lower];

  if (lower.includes("ed25519")) return "other/Ed25519";
  if (lower.includes("ed448")) return "other/Ed448";
  if (lower.includes("x25519") || lower.includes("curve25519")) {
    return "other/Curve25519";
  }
  if (lower.includes("x448") || lower.includes("curve448")) {
    return "other/Curve448";
  }
  if (lower.includes("p-256") || lower.includes("secp256r1") || lower.includes("prime256v1")) {
    return "nist/P-256";
  }
  if (lower.includes("p-384") || lower.includes("secp384r1")) return "nist/P-384";
  if (lower.includes("p-521") || lower.includes("secp521r1")) return "nist/P-521";
  if (lower.includes("secp256k1")) return "secg/secp256k1";
  if (lower.includes("brainpoolp256r1")) return "brainpool/brainpoolP256r1";
  if (lower.includes("brainpoolp384r1")) return "brainpool/brainpoolP384r1";
  if (lower.includes("brainpoolp512r1")) return "brainpool/brainpoolP512r1";

  return undefined;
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

/** Relationship type used when migrating certificate signatureAlgorithmRef → 1.7. */
export const RELATED_TYPE_SIGNATURE_ALGORITHM = "signatureAlgorithm" as const;
/** Relationship type used when migrating subjectPublicKeyRef → 1.7. */
export const RELATED_TYPE_SUBJECT_PUBLIC_KEY = "subjectPublicKey" as const;
/** Relationship type used when migrating related-crypto-material algorithmRef → 1.7. */
export const RELATED_TYPE_ALGORITHM = "algorithm" as const;
/** Relationship type used when migrating protocol cryptoRefArray entries → 1.7. */
export const RELATED_TYPE_PROTOCOL_CRYPTO = "protocolCrypto" as const;

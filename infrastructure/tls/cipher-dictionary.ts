/**
 * Runtime TLS cipher dictionary + algorithm mapping (L-RT-03 / L-RT-TLS-DICT).
 *
 * Maps OpenSSL/Node suite *names* to coarse algorithm classes for inventory
 * metrics. This is **not** discovery negotiated-semantics (ADV-DISC-004) and
 * does **not** invent TLS 1.3 key-exchange groups from AEAD cipher names.
 */

export type TlsKeyExchangeClass =
  | "tls13-aead-no-kex"
  | "ecdhe"
  | "dhe"
  | "rsa-static"
  | "psk"
  | "hybrid-named"
  | "unknown";

export type TlsBulkCipherClass =
  | "aes-gcm"
  | "aes-ccm"
  | "chacha20-poly1305"
  | "aes-cbc"
  | "3des-cbc"
  | "camellia-cbc"
  | "aria-gcm"
  | "unknown";

export type TlsMacOrAeadClass = "aead" | "sha384" | "sha256" | "sha1" | "unknown";

export interface CipherSuiteMapping {
  /** OpenSSL / Node cipher suite name used in probes. */
  name: string;
  keyExchange: TlsKeyExchangeClass;
  bulkCipher: TlsBulkCipherClass;
  macOrAead: TlsMacOrAeadClass;
  /** Protocol versions where this *name* is meaningful as a suite offer. */
  tlsVersions: Array<"TLSv1.2" | "TLSv1.3">;
  /** True when the suite name encodes AEAD only (TLS 1.3) — KEX is not implied. */
  tls13AeadDoesNotEncodeKex: boolean;
  /** Coarse quantum-relevant naming hint — name heuristic only, not a PQ claim. */
  quantumNameHint: "classical" | "hybrid-named" | "unknown";
  notes: string[];
}

/** Expanded default ALPN candidates for matrix probes (budget may slice). */
export const DEFAULT_ALPN_CANDIDATES = [
  "h2",
  "http/1.1",
  "h3",
  "acme-tls/1",
  "dot",
] as const;

/**
 * Broader cipher probe dictionary — Node/OpenSSL names with algorithm mapping.
 * Includes modern AEAD suites plus legacy/static names expected to reject on
 * hardened servers (counted in ciphersRejected for metrics).
 */
export const CIPHER_DICTIONARY: readonly CipherSuiteMapping[] = [
  {
    name: "TLS_AES_256_GCM_SHA384",
    keyExchange: "tls13-aead-no-kex",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.3"],
    tls13AeadDoesNotEncodeKex: true,
    quantumNameHint: "classical",
    notes: ["TLS 1.3 AEAD suite — selected named group is not encoded in this name."],
  },
  {
    name: "TLS_AES_128_GCM_SHA256",
    keyExchange: "tls13-aead-no-kex",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.3"],
    tls13AeadDoesNotEncodeKex: true,
    quantumNameHint: "classical",
    notes: ["TLS 1.3 AEAD suite — selected named group is not encoded in this name."],
  },
  {
    name: "TLS_CHACHA20_POLY1305_SHA256",
    keyExchange: "tls13-aead-no-kex",
    bulkCipher: "chacha20-poly1305",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.3"],
    tls13AeadDoesNotEncodeKex: true,
    quantumNameHint: "classical",
    notes: ["TLS 1.3 AEAD suite — selected named group is not encoded in this name."],
  },
  {
    name: "TLS_AES_128_CCM_SHA256",
    keyExchange: "tls13-aead-no-kex",
    bulkCipher: "aes-ccm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.3"],
    tls13AeadDoesNotEncodeKex: true,
    quantumNameHint: "classical",
    notes: ["TLS 1.3 CCM suite — KEX group not implied."],
  },
  {
    name: "TLS_AES_128_CCM_8_SHA256",
    keyExchange: "tls13-aead-no-kex",
    bulkCipher: "aes-ccm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.3"],
    tls13AeadDoesNotEncodeKex: true,
    quantumNameHint: "classical",
    notes: ["TLS 1.3 CCM_8 suite — often rejected; KEX group not implied."],
  },
  {
    name: "ECDHE-RSA-AES256-GCM-SHA384",
    keyExchange: "ecdhe",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 ECDHE + RSA auth + AES-GCM."],
  },
  {
    name: "ECDHE-RSA-AES128-GCM-SHA256",
    keyExchange: "ecdhe",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 ECDHE + RSA auth + AES-GCM."],
  },
  {
    name: "ECDHE-RSA-CHACHA20-POLY1305",
    keyExchange: "ecdhe",
    bulkCipher: "chacha20-poly1305",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 ECDHE + ChaCha20-Poly1305."],
  },
  {
    name: "ECDHE-ECDSA-AES256-GCM-SHA384",
    keyExchange: "ecdhe",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 ECDHE + ECDSA auth + AES-GCM."],
  },
  {
    name: "ECDHE-ECDSA-AES128-GCM-SHA256",
    keyExchange: "ecdhe",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 ECDHE + ECDSA auth + AES-GCM."],
  },
  {
    name: "ECDHE-ECDSA-CHACHA20-POLY1305",
    keyExchange: "ecdhe",
    bulkCipher: "chacha20-poly1305",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 ECDHE + ECDSA + ChaCha20-Poly1305."],
  },
  {
    name: "DHE-RSA-AES256-GCM-SHA384",
    keyExchange: "dhe",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 DHE (finite-field) + RSA auth."],
  },
  {
    name: "DHE-RSA-AES128-GCM-SHA256",
    keyExchange: "dhe",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 DHE + RSA auth."],
  },
  {
    name: "ECDHE-RSA-AES256-SHA384",
    keyExchange: "ecdhe",
    bulkCipher: "aes-cbc",
    macOrAead: "sha384",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 CBC-SHA — often disabled on hardened servers."],
  },
  {
    name: "ECDHE-RSA-AES128-SHA256",
    keyExchange: "ecdhe",
    bulkCipher: "aes-cbc",
    macOrAead: "sha256",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["TLS 1.2 CBC-SHA256 — often disabled on hardened servers."],
  },
  {
    name: "AES256-GCM-SHA384",
    keyExchange: "rsa-static",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["Static RSA key transport — quantum-vulnerable KEX if accepted."],
  },
  {
    name: "AES128-GCM-SHA256",
    keyExchange: "rsa-static",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["Static RSA key transport — quantum-vulnerable KEX if accepted."],
  },
  {
    name: "CAMELLIA256-SHA",
    keyExchange: "rsa-static",
    bulkCipher: "camellia-cbc",
    macOrAead: "sha1",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["Legacy Camellia-CBC — expect reject on modern stacks."],
  },
  {
    name: "ARIA128-GCM-SHA256",
    keyExchange: "unknown",
    bulkCipher: "aria-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["ARIA-GCM — availability depends on OpenSSL build; often rejected."],
  },
  {
    name: "DES-CBC3-SHA",
    keyExchange: "rsa-static",
    bulkCipher: "3des-cbc",
    macOrAead: "sha1",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "classical",
    notes: ["3DES legacy — expect reject; retained for reject metrics."],
  },
  {
    // Name-heuristic only: stock Node/OpenSSL will reject. Detects hybrid-* labels
    // if a custom stack exposes them as cipher suite strings (rare / non-IANA).
    name: "ECDHE-RSA-AES256-GCM-SHA384-Kyber",
    keyExchange: "hybrid-named",
    bulkCipher: "aes-gcm",
    macOrAead: "aead",
    tlsVersions: ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: false,
    quantumNameHint: "hybrid-named",
    notes: [
      "Non-standard hybrid-looking name for reject/detect metrics only — not an IANA suite and not a PQ capability claim.",
    ],
  },
] as const;

/** Flat list of dictionary suite names (probe order). */
export const DEFAULT_CIPHERS: readonly string[] = CIPHER_DICTIONARY.map((e) => e.name);

const BY_NAME = new Map(
  CIPHER_DICTIONARY.map((e) => [e.name.toUpperCase(), e] as const),
);

/**
 * Map a cipher suite name to algorithm classes.
 * Unknown names get conservative `unknown` classes — never invent TLS 1.3 KEX.
 */
export function mapCipherSuite(name: string): CipherSuiteMapping {
  const key = name.trim().toUpperCase();
  const known = BY_NAME.get(key);
  if (known) return { ...known, notes: [...known.notes] };

  const isTls13Aead = /^TLS_(AES_|CHACHA20_)/i.test(name);
  const hybridNamed = /kem|kyber|mlkem|hybrid/i.test(name);
  const ecdhe = /ECDHE/i.test(name);
  const dhe = /(^|-)DHE-/i.test(name) && !ecdhe;
  // OpenSSL static-RSA suite names often omit an explicit KEX token (e.g. AES128-GCM-SHA256).
  const rsaStatic =
    /^(AES|CAMELLIA|DES|RC4|ARIA)/i.test(name) ||
    (!ecdhe && !dhe && !isTls13Aead && /(?:^|-)RSA-/i.test(name));

  let keyExchange: TlsKeyExchangeClass = "unknown";
  if (isTls13Aead) keyExchange = "tls13-aead-no-kex";
  else if (hybridNamed) keyExchange = "hybrid-named";
  else if (ecdhe) keyExchange = "ecdhe";
  else if (dhe) keyExchange = "dhe";
  else if (rsaStatic) keyExchange = "rsa-static";
  else if (/PSK/i.test(name)) keyExchange = "psk";

  let bulkCipher: TlsBulkCipherClass = "unknown";
  if (/CHACHA20/i.test(name)) bulkCipher = "chacha20-poly1305";
  else if (/AES.*GCM|GCM.*AES|AES_\d+_GCM/i.test(name)) bulkCipher = "aes-gcm";
  else if (/CCM/i.test(name)) bulkCipher = "aes-ccm";
  else if (/3DES|DES-CBC3/i.test(name)) bulkCipher = "3des-cbc";
  else if (/CAMELLIA/i.test(name)) bulkCipher = "camellia-cbc";
  else if (/ARIA/i.test(name)) bulkCipher = "aria-gcm";
  else if (/AES/i.test(name)) bulkCipher = "aes-cbc";

  let macOrAead: TlsMacOrAeadClass = "unknown";
  if (/GCM|CCM|POLY1305|CHACHA20/i.test(name)) macOrAead = "aead";
  else if (/SHA384/i.test(name)) macOrAead = "sha384";
  else if (/SHA256/i.test(name)) macOrAead = "sha256";
  else if (/SHA\b|SHA1/i.test(name)) macOrAead = "sha1";

  return {
    name,
    keyExchange,
    bulkCipher,
    macOrAead,
    tlsVersions: isTls13Aead ? ["TLSv1.3"] : ["TLSv1.2"],
    tls13AeadDoesNotEncodeKex: isTls13Aead,
    quantumNameHint: hybridNamed ? "hybrid-named" : isTls13Aead || ecdhe || dhe || rsaStatic ? "classical" : "unknown",
    notes: isTls13Aead
      ? ["Unlisted TLS 1.3-looking AEAD name — KEX group is not inferred from the suite string."]
      : ["Unlisted suite name — mapping is heuristic only."],
  };
}

export interface DictionaryFamilyCoverage {
  tls13Aead: number;
  ecdhe: number;
  dhe: number;
  rsaStatic: number;
  hybridNamed: number;
  aeadBulk: number;
  legacyBulk: number;
}

export interface CipherDictionaryMetrics {
  dictionarySize: number;
  mappedEntries: number;
  probedCount: number;
  acceptedCount: number;
  rejectedCount: number;
  familyCoverage: DictionaryFamilyCoverage;
  /** Always true — documents honesty invariant for reviewers / gates. */
  tls13AeadDoesNotEncodeKex: true;
  probedMappings: Array<{
    name: string;
    accepted: boolean;
    keyExchange: TlsKeyExchangeClass;
    bulkCipher: TlsBulkCipherClass;
    tls13AeadDoesNotEncodeKex: boolean;
  }>;
}

export function summarizeDictionaryCoverage(
  dictionaryNames: readonly string[],
): DictionaryFamilyCoverage {
  const coverage: DictionaryFamilyCoverage = {
    tls13Aead: 0,
    ecdhe: 0,
    dhe: 0,
    rsaStatic: 0,
    hybridNamed: 0,
    aeadBulk: 0,
    legacyBulk: 0,
  };
  for (const name of dictionaryNames) {
    const m = mapCipherSuite(name);
    if (m.keyExchange === "tls13-aead-no-kex") coverage.tls13Aead += 1;
    if (m.keyExchange === "ecdhe") coverage.ecdhe += 1;
    if (m.keyExchange === "dhe") coverage.dhe += 1;
    if (m.keyExchange === "rsa-static") coverage.rsaStatic += 1;
    if (m.keyExchange === "hybrid-named") coverage.hybridNamed += 1;
    if (m.macOrAead === "aead") coverage.aeadBulk += 1;
    else coverage.legacyBulk += 1;
  }
  return coverage;
}

export function buildCipherDictionaryMetrics(input: {
  dictionaryNames: readonly string[];
  probed: ReadonlyArray<{ name: string; accepted: boolean }>;
}): CipherDictionaryMetrics {
  const probedMappings = input.probed.map((p) => {
    const m = mapCipherSuite(p.name);
    return {
      name: p.name,
      accepted: p.accepted,
      keyExchange: m.keyExchange,
      bulkCipher: m.bulkCipher,
      tls13AeadDoesNotEncodeKex: m.tls13AeadDoesNotEncodeKex,
    };
  });
  return {
    dictionarySize: input.dictionaryNames.length,
    mappedEntries: input.dictionaryNames.length,
    probedCount: probedMappings.length,
    acceptedCount: probedMappings.filter((p) => p.accepted).length,
    rejectedCount: probedMappings.filter((p) => !p.accepted).length,
    familyCoverage: summarizeDictionaryCoverage(input.dictionaryNames),
    tls13AeadDoesNotEncodeKex: true,
    probedMappings,
  };
}

/** Minimum dictionary size for runtime-visibility alpha exit (GATE L-RT-03). */
export const MIN_CIPHER_DICTIONARY_SIZE = 12;

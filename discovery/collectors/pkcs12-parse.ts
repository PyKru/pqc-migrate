/**
 * CRI-DISCOVERY-PKCS12-01 — single pinned PKCS#12 parse path.
 *
 * Pin: pkijs@4.0.1 + asn1js@4.1.0 (exact). Node `crypto.X509Certificate` is
 * used only on extracted certBag DER — never as a parallel PKCS#12 parser.
 *
 * Bag doctrine: classify by SafeBag OID first (refuse-first). Unknown OIDs
 * trigger whole-container refuse (IR-O5) without emitting sibling certBags.
 *
 * Forbidden: node-forge, openssl CLI, tls.createSecureContext PFX load,
 * dual-parser fallback, invented PBE schemes.
 */

import * as asn1js from "asn1js";
import * as pkijs from "pkijs";

/** RFC 7292 SafeBag type OIDs. */
export const BAG_OID = {
  keyBag: "1.2.840.113549.1.12.10.1.1",
  pkcs8ShroudedKeyBag: "1.2.840.113549.1.12.10.1.2",
  certBag: "1.2.840.113549.1.12.10.1.3",
  crlBag: "1.2.840.113549.1.12.10.1.4",
  secretBag: "1.2.840.113549.1.12.10.1.5",
  safeContentsBag: "1.2.840.113549.1.12.10.1.6",
} as const;

export type Pkcs12BagKind =
  | "certBag"
  | "pkcs8ShroudedKeyBag"
  | "keyBag"
  | "crlBag"
  | "secretBag"
  | "safeContentsBag"
  | "unknown";

export const PKCS12_PARSE_BUDGETS = {
  maxNestingDepth: 4,
  maxBagCount: 64,
  maxDecodeBytes: 4_000_000,
  maxDecodeMs: 2_000,
} as const;

export type Pkcs12BagCounts = Record<Pkcs12BagKind, number>;

export type Pkcs12ParseSuccess = {
  ok: true;
  certDers: Buffer[];
  bagCounts: Pkcs12BagCounts;
  keyBagPresent: boolean;
  secretBagPresent: boolean;
  crlSkipped: boolean;
  decodeBytes: number;
};

export type Pkcs12ParseFailure = {
  ok: false;
  code: string;
  message: string;
  bagCounts?: Pkcs12BagCounts;
};

export type Pkcs12ParseResult = Pkcs12ParseSuccess | Pkcs12ParseFailure;

function emptyCounts(): Pkcs12BagCounts {
  return {
    certBag: 0,
    pkcs8ShroudedKeyBag: 0,
    keyBag: 0,
    crlBag: 0,
    secretBag: 0,
    safeContentsBag: 0,
    unknown: 0,
  };
}

function classifyBagOid(bagId: string): Pkcs12BagKind {
  switch (bagId) {
    case BAG_OID.certBag:
      return "certBag";
    case BAG_OID.pkcs8ShroudedKeyBag:
      return "pkcs8ShroudedKeyBag";
    case BAG_OID.keyBag:
      return "keyBag";
    case BAG_OID.crlBag:
      return "crlBag";
    case BAG_OID.secretBag:
      return "secretBag";
    case BAG_OID.safeContentsBag:
      return "safeContentsBag";
    default:
      return "unknown";
  }
}

function wipe(buf: Uint8Array | undefined): void {
  if (!buf) return;
  buf.fill(0);
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength,
  ) as ArrayBuffer;
}

type WalkState = {
  counts: Pkcs12BagCounts;
  certDers: Buffer[];
  bagTotal: number;
  decodeBytes: number;
  unknownPresent: boolean;
  keyBagPresent: boolean;
  secretBagPresent: boolean;
  crlSkipped: boolean;
  deadlineMs: number;
};

function budgetCheck(
  state: WalkState,
  addBytes: number,
): Pkcs12ParseFailure | null {
  if (Date.now() > state.deadlineMs) {
    return {
      ok: false,
      code: "PARSE_BUDGET",
      message: "PKCS#12 decode exceeded wall-time budget",
      bagCounts: state.counts,
    };
  }
  state.decodeBytes += addBytes;
  if (state.decodeBytes > PKCS12_PARSE_BUDGETS.maxDecodeBytes) {
    return {
      ok: false,
      code: "DECODE_TOO_LARGE",
      message: "PKCS#12 post-decode expansion exceeded budget",
      bagCounts: state.counts,
    };
  }
  return null;
}

/**
 * Read bagId from a SafeBag ASN.1 SEQUENCE without requiring SafeBagValueFactory
 * (unknown OIDs must be classifiable for IR-O5 whole-container refuse).
 */
function readBagId(bagSchema: asn1js.BaseBlock): string | null {
  if (!(bagSchema instanceof asn1js.Sequence)) return null;
  const values = bagSchema.valueBlock.value;
  if (!values || values.length < 1) return null;
  const oid = values[0];
  if (!(oid instanceof asn1js.ObjectIdentifier)) return null;
  return oid.valueBlock.toString();
}

function extractCertDerFromBagSchema(
  bagSchema: asn1js.BaseBlock,
): Buffer | null {
  try {
    // Prefer pkijs CertBag when OID is known certBag.
    const bag = new pkijs.SafeBag({ schema: bagSchema });
    const value = bag.bagValue as pkijs.CertBag;
    if (!(value instanceof pkijs.CertBag)) return null;
    if (value.certId && value.certId !== pkijs.id_CertBag_X509Certificate) {
      return null;
    }
    const certValue = value.certValue;
    if (!(certValue instanceof asn1js.OctetString)) return null;
    const hex = certValue.valueBlock.valueHexView;
    if (!hex || hex.byteLength === 0) return null;
    return Buffer.from(hex);
  } catch {
    return null;
  }
}

function walkSafeContentsAsn(
  safeContentsBer: ArrayBuffer,
  depth: number,
  state: WalkState,
): Pkcs12ParseFailure | null {
  if (depth > PKCS12_PARSE_BUDGETS.maxNestingDepth) {
    return {
      ok: false,
      code: "NESTING_BUDGET",
      message: "PKCS#12 safeContentsBag nesting exceeded budget",
      bagCounts: state.counts,
    };
  }
  const oversize = budgetCheck(state, safeContentsBer.byteLength);
  if (oversize) return oversize;

  let asn1: asn1js.FromBerResult;
  try {
    asn1 = asn1js.fromBER(safeContentsBer);
  } catch {
    return {
      ok: false,
      code: "MALFORMED_PKCS12",
      message: "SafeContents ASN.1 parse failed",
      bagCounts: state.counts,
    };
  }
  if (asn1.offset === -1 || !(asn1.result instanceof asn1js.Sequence)) {
    return {
      ok: false,
      code: "MALFORMED_PKCS12",
      message: "SafeContents is not an ASN.1 SEQUENCE",
      bagCounts: state.counts,
    };
  }

  for (const bagSchema of asn1.result.valueBlock.value) {
    if (Date.now() > state.deadlineMs) {
      return {
        ok: false,
        code: "PARSE_BUDGET",
        message: "PKCS#12 decode exceeded wall-time budget",
        bagCounts: state.counts,
      };
    }

    state.bagTotal += 1;
    if (state.bagTotal > PKCS12_PARSE_BUDGETS.maxBagCount) {
      return {
        ok: false,
        code: "BAG_COUNT_BUDGET",
        message: "PKCS#12 bag count exceeded budget",
        bagCounts: state.counts,
      };
    }

    const bagId = readBagId(bagSchema);
    if (!bagId) {
      return {
        ok: false,
        code: "AMBIGUOUS_BAG_STRUCTURE",
        message: "SafeBag missing bagId OID",
        bagCounts: state.counts,
      };
    }
    const kind = classifyBagOid(bagId);
    state.counts[kind] += 1;

    if (kind === "unknown") {
      state.unknownPresent = true;
      continue;
    }
    if (kind === "keyBag" || kind === "pkcs8ShroudedKeyBag") {
      state.keyBagPresent = true;
      // Do not decode key bagValue octets.
      continue;
    }
    if (kind === "secretBag") {
      state.secretBagPresent = true;
      continue;
    }
    if (kind === "crlBag") {
      state.crlSkipped = true;
      continue;
    }
    if (kind === "safeContentsBag") {
      // Nested SafeContents is [0] EXPLICIT SafeContents inside SafeBag.
      try {
        const bag = new pkijs.SafeBag({ schema: bagSchema });
        const nested = bag.bagValue as pkijs.SafeContents;
        const nestedBer = nested.toSchema().toBER(false);
        const nestedFail = walkSafeContentsAsn(nestedBer, depth + 1, state);
        if (nestedFail) return nestedFail;
      } catch {
        return {
          ok: false,
          code: "AMBIGUOUS_BAG_STRUCTURE",
          message: "safeContentsBag could not be enumerated",
          bagCounts: state.counts,
        };
      }
      continue;
    }
    if (kind === "certBag") {
      const der = extractCertDerFromBagSchema(bagSchema);
      if (!der) {
        return {
          ok: false,
          code: "MALFORMED_CERT",
          message: "certBag present but X.509 DER could not be extracted",
          bagCounts: state.counts,
        };
      }
      const derBudget = budgetCheck(state, der.byteLength);
      if (derBudget) return derBudget;
      state.certDers.push(der);
    }
  }
  return null;
}

async function unlockSafeContentsBytes(
  contentInfo: pkijs.ContentInfo,
  password: Uint8Array,
): Promise<{ ok: true; bytes: ArrayBuffer } | { ok: false; code: string; message: string }> {
  if (contentInfo.contentType === pkijs.id_ContentType_Data) {
    const content = contentInfo.content;
    if (!(content instanceof asn1js.OctetString)) {
      return {
        ok: false,
        code: "MALFORMED_PKCS12",
        message: "AuthSafe Data content is not OCTET STRING",
      };
    }
    return { ok: true, bytes: content.getValue() };
  }
  if (contentInfo.contentType === pkijs.id_ContentType_EncryptedData) {
    try {
      const cmsEncrypted = new pkijs.EncryptedData({ schema: contentInfo.content });
      const decrypted = await cmsEncrypted.decrypt({
        password: toArrayBuffer(password),
      });
      return { ok: true, bytes: decrypted };
    } catch {
      return {
        ok: false,
        code: "ENCRYPTED_BAG_UNAVAILABLE",
        message: "PKCS#12 SafeContents could not be unlocked with empty secret",
      };
    }
  }
  return {
    ok: false,
    code: "AMBIGUOUS_BAG_STRUCTURE",
    message: "PKCS#12 AuthSafe ContentInfo type is not Data/EncryptedData",
  };
}

/**
 * Parse one PKCS#12 container under empty-password MVP + hard budgets.
 * Never returns private-key bytes.
 */
export async function parsePkcs12PublicCerts(
  containerBytes: Uint8Array,
): Promise<Pkcs12ParseResult> {
  const deadlineMs = Date.now() + PKCS12_PARSE_BUDGETS.maxDecodeMs;
  // Gate §7: empty UTF-8 secret. pkijs@4.0.1 requires ArrayBufferView — encode "".
  const password = new TextEncoder().encode("");

  try {
    let asn1: asn1js.FromBerResult;
    try {
      asn1 = asn1js.fromBER(toArrayBuffer(containerBytes));
    } catch {
      return {
        ok: false,
        code: "MALFORMED_PKCS12",
        message: "PKCS#12 ASN.1 parse failed",
      };
    }
    if (asn1.offset === -1 || !asn1.result) {
      return {
        ok: false,
        code: "MALFORMED_PKCS12",
        message: "PKCS#12 ASN.1 parse failed",
      };
    }

    let pfx: pkijs.PFX;
    try {
      pfx = new pkijs.PFX({ schema: asn1.result });
    } catch {
      return {
        ok: false,
        code: "MALFORMED_PKCS12",
        message: "PKCS#12 PFX structure invalid",
      };
    }

    try {
      await pfx.parseInternalValues({
        password: toArrayBuffer(password),
        checkIntegrity: true,
      });
    } catch {
      return {
        ok: false,
        code: "PASSWORD_REQUIRED",
        message:
          "PKCS#12 requires a non-empty password or failed empty-secret integrity check",
      };
    }

    const authSafe = pfx.parsedValue?.authenticatedSafe;
    if (!authSafe?.safeContents?.length) {
      return {
        ok: false,
        code: "MALFORMED_PKCS12",
        message: "PKCS#12 AuthSafe missing SafeContents",
      };
    }

    const state: WalkState = {
      counts: emptyCounts(),
      certDers: [],
      bagTotal: 0,
      decodeBytes: containerBytes.byteLength,
      unknownPresent: false,
      keyBagPresent: false,
      secretBagPresent: false,
      crlSkipped: false,
      deadlineMs,
    };

    for (const ci of authSafe.safeContents) {
      const unlocked = await unlockSafeContentsBytes(ci, password);
      if (!unlocked.ok) {
        return {
          ok: false,
          code: unlocked.code,
          message: unlocked.message,
          bagCounts: state.counts,
        };
      }
      const walkFail = walkSafeContentsAsn(unlocked.bytes, 0, state);
      if (walkFail) return walkFail;
    }

    // IR-O5 / gate: any unknown bag → whole-container refuse (no cert emit).
    if (state.unknownPresent) {
      return {
        ok: false,
        code: "AMBIGUOUS_BAG_STRUCTURE",
        message: "unknown SafeBag OID — whole-container refuse",
        bagCounts: state.counts,
      };
    }

    if (state.secretBagPresent && state.certDers.length === 0) {
      return {
        ok: false,
        code: "SECRET_BAG_REFUSED",
        message: "secretBag present with no public certBag",
        bagCounts: state.counts,
      };
    }

    if (state.certDers.length === 0) {
      if (state.keyBagPresent) {
        return {
          ok: false,
          code: "PRIVATE_KEY_MATERIAL_REFUSED",
          message: "private-key bag(s) present with no public certBag",
          bagCounts: state.counts,
        };
      }
      if (state.crlSkipped) {
        return {
          ok: false,
          code: "CRL_BAG_SKIPPED",
          message: "CRL-only PKCS#12 — CRL inventory out of MVP scope",
          bagCounts: state.counts,
        };
      }
      return {
        ok: false,
        code: "NO_PUBLIC_CERT_BAG",
        message: "no public certBag recoverable from PKCS#12",
        bagCounts: state.counts,
      };
    }

    return {
      ok: true,
      certDers: state.certDers,
      bagCounts: state.counts,
      keyBagPresent: state.keyBagPresent,
      secretBagPresent: state.secretBagPresent,
      crlSkipped: state.crlSkipped,
      decodeBytes: state.decodeBytes,
    };
  } finally {
    // S6: wipe the ephemeral empty-password buffer we allocated.
    // Honesty: this does NOT scrub pkijs.PFX / AuthSafe internal decrypted
    // state after parseInternalValues — no unsupported zeroization claim.
    wipe(password);
  }
}

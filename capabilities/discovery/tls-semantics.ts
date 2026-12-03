/**
 * CRI-Discovery active TLS negotiated semantics helpers — SoT after
 * CRI-TRANSFORM-01-B38 leaf extract (TX-P4-DISC seventh reversible leaf).
 *
 * Extracted from `discovery/tls-semantics.ts` (compatibility re-export retained
 * at old path). ADV-DISC-004 / SEM-02 field separation: negotiated KEX,
 * certificate public key, cipher, and probe-accepted suites are independent.
 * Does not authorize TLS probes or production cutover. Does not merge Model A/B
 * inventories (ADR 0002). Holds unchanged.
 */

import {
  inferKeyExchangeFromTls12Cipher,
  isTls13Version,
} from "../../discovery/collectors/passive-network/adapters/common";

export interface ActiveTlsSemanticsInput {
  protocol?: string;
  cipher?: string;
  /** Peer certificate subject public-key algorithm when observed. */
  certificatePublicKeyAlgorithm?: string;
  /**
   * From Node `TLSSocket.getEphemeralKeyInfo()` when available
   * (typically TLS 1.2 ECDHE/DHE; often empty on TLS 1.3).
   */
  ephemeralKeyType?: string;
  ephemeralKeyName?: string;
  ephemeralKeySize?: number;
  /** Suites accepted under budgeted client-chosen probes (not advertisements). */
  probeAcceptedCiphers?: string[];
}

export interface ActiveTlsSemantics {
  /** Primary migration-posture algorithm (KEX when known, else cert PK). */
  postureAlgorithm: string;
  algorithmMeaning:
    | "negotiated-key-exchange"
    | "certificate-public-key"
    | "unknown";
  negotiatedKeyExchange?: string;
  selectedKeyExchangeGroup?: string;
  certificatePublicKeyAlgorithm?: string;
  negotiatedCipher?: string;
  handshakeCompleteness: "established" | "unknown";
  notes: string[];
  cryptographicEvidenceStatus: Record<string, "observed" | "unknown" | "inferred-from-cipher" | "probe-budget">;
  metadata: Record<string, string>;
}

function fromEphemeral(input: ActiveTlsSemanticsInput): {
  kex?: string;
  group?: string;
  notes: string[];
} {
  const notes: string[] = [];
  const type = (input.ephemeralKeyType ?? "").toUpperCase();
  if (!type) return { notes };
  if (type === "ECDH" || type === "ECDHE") {
    const group = input.ephemeralKeyName?.trim() || undefined;
    notes.push(
      group
        ? `Ephemeral ECDHE group observed via TLS stack: ${group}`
        : "Ephemeral ECDHE observed via TLS stack (group name unavailable)",
    );
    return { kex: "ECDHE", group, notes };
  }
  if (type === "DH" || type === "DHE") {
    notes.push(
      input.ephemeralKeySize
        ? `Ephemeral DHE observed via TLS stack (size=${input.ephemeralKeySize})`
        : "Ephemeral DHE observed via TLS stack",
    );
    return { kex: "DHE", notes };
  }
  notes.push(`Ephemeral key info type recorded as opaque: ${type}`);
  return { kex: type, notes };
}

/**
 * Derive first-class negotiated vs certificate fields for an active TLS probe.
 */
export function deriveActiveTlsSemantics(
  input: ActiveTlsSemanticsInput,
): ActiveTlsSemantics {
  const notes: string[] = [];
  const certPk = input.certificatePublicKeyAlgorithm;
  const cipher = input.cipher;
  const tls13 = isTls13Version(input.protocol);

  let negotiatedKeyExchange: string | undefined;
  let selectedKeyExchangeGroup: string | undefined;
  let kexProvenance: "observed" | "inferred-from-cipher" | "unknown" = "unknown";

  const eph = fromEphemeral(input);
  notes.push(...eph.notes);
  if (eph.kex) {
    negotiatedKeyExchange = eph.kex;
    selectedKeyExchangeGroup = eph.group;
    kexProvenance = "observed";
  }

  if (!negotiatedKeyExchange && cipher) {
    // TLS 1.3 AEAD suite names never encode KEX (see tls13CipherImpliesKeyExchange).
    if (tls13 || isTls13CipherName(cipher)) {
      notes.push(
        "TLS 1.3 cipher suites do not encode key exchange; Node inventory probe does not expose selected named group — negotiated KEX left unknown",
      );
    } else {
      const inferred = inferKeyExchangeFromTls12Cipher(cipher);
      if (inferred) {
        negotiatedKeyExchange = inferred;
        kexProvenance = "inferred-from-cipher";
        notes.push(
          `Negotiated key exchange inferred from TLS 1.2 cipher suite name (${cipher}) → ${inferred}`,
        );
      }
    }
  }

  if (certPk) {
    notes.push(
      negotiatedKeyExchange
        ? `Certificate public-key algorithm (${certPk}) recorded separately from negotiated key exchange`
        : `Negotiated key exchange unknown; posture algorithm reflects certificate public-key metadata only (${certPk})`,
    );
  }

  const postureAlgorithm = negotiatedKeyExchange ?? certPk ?? "UNKNOWN";
  const algorithmMeaning = negotiatedKeyExchange
    ? "negotiated-key-exchange"
    : certPk
      ? "certificate-public-key"
      : "unknown";

  const probeAccepted = input.probeAcceptedCiphers ?? [];
  notes.push(
    "probeAcceptedCiphers are budgeted client-chosen negotiation successes — not a full server advertisement matrix",
  );

  const cryptographicEvidenceStatus: ActiveTlsSemantics["cryptographicEvidenceStatus"] =
    {
      negotiatedKeyExchange:
        kexProvenance === "unknown" ? "unknown" : kexProvenance,
      selectedKeyExchangeGroup: selectedKeyExchangeGroup
        ? "observed"
        : "unknown",
      certificatePublicKeyAlgorithm: certPk ? "observed" : "unknown",
      negotiatedCipher: cipher ? "observed" : "unknown",
      probeAcceptedCiphers: probeAccepted.length ? "probe-budget" : "unknown",
      offeredKeyExchangeGroups: "unknown",
    };

  return {
    postureAlgorithm,
    algorithmMeaning,
    negotiatedKeyExchange,
    selectedKeyExchangeGroup,
    certificatePublicKeyAlgorithm: certPk,
    negotiatedCipher: cipher,
    handshakeCompleteness: cipher || input.protocol ? "established" : "unknown",
    notes,
    cryptographicEvidenceStatus,
    metadata: {
      algorithmMeaning,
      kexProvenance,
      defaultNegotiatedCipher: cipher ?? "",
      defaultNegotiatedProtocol: input.protocol ?? "",
      probeAcceptedCiphers: probeAccepted.slice(0, 8).join(","),
      probeAcceptedAreNotAdvertisements: "true",
      certificatePublicKeyAlgorithm: certPk ?? "",
      negotiatedKeyExchange: negotiatedKeyExchange ?? "",
      selectedKeyExchangeGroup: selectedKeyExchangeGroup ?? "",
      cryptographicEvidenceStatus: JSON.stringify(cryptographicEvidenceStatus),
      tls13KexGroupUnavailableFromNode:
        tls13 || isTls13CipherName(cipher ?? "") ? "true" : "false",
    },
  };
}

function isTls13CipherName(cipher: string): boolean {
  const c = cipher.toUpperCase();
  return (
    c.startsWith("TLS_AES_") ||
    c.startsWith("TLS_CHACHA20_") ||
    c.includes("TLS_AES_") ||
    c.includes("TLS_CHACHA20_")
  );
}

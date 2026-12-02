import tls from "node:tls";
import { X509Certificate } from "node:crypto";

export interface CipherProbeResult {
  protocol: string;
  cipher: string;
  accepted: boolean;
  error?: string;
  sni?: string;
  alpn?: string | false;
}

export interface MatrixProbeResult {
  kind: "sni" | "alpn";
  value: string;
  accepted: boolean;
  negotiatedAlpn?: string | false;
  error?: string;
}

export interface TlsEndpointAssessment {
  host: string;
  port: number;
  authorized: true;
  readOnly: true;
  auditMode: "multi-connection-cipher-audit";
  connectionBudget: {
    maxConnections: number;
    used: number;
    minIntervalMs: number;
  };
  observed: {
    protocolsAccepted: string[];
    ciphersAccepted: string[];
    ciphersRejected: string[];
    probes: CipherProbeResult[];
    sniMatrix: MatrixProbeResult[];
    alpnMatrix: MatrixProbeResult[];
    certificate?: {
      subject: string;
      issuer: string;
      validTo: string;
      publicKeyAlgorithm: string;
      fingerprintSha256?: string;
      /** DER bytes for optional signature-algorithm extraction by callers. */
      rawDerBase64?: string;
    };
    hybridKexObserved: boolean;
    defaultNegotiation?: {
      protocol?: string;
      cipher?: string;
      authorizedPeer: boolean;
      alpn?: string | false;
      sni?: string;
      /** Present for TLS 1.2 ECDHE/DHE when the platform stack exposes it; often empty on TLS 1.3. */
      ephemeralKeyInfo?: {
        type?: string;
        name?: string;
        size?: number;
      };
    };
  };
  configured: "not-applicable";
  cipherDictionarySize: number;
  inferred: string[];
  notes: string[];
}

const DEFAULT_PROTOCOLS: Array<"TLSv1.2" | "TLSv1.3"> = ["TLSv1.3", "TLSv1.2"];

/**
 * Broader cipher probe dictionary — Node/OpenSSL names.
 * Includes modern AEAD suites plus a few legacy/static names expected to reject
 * on hardened servers (counted in ciphersRejected for metrics).
 */
export const DEFAULT_CIPHERS = [
  "TLS_AES_256_GCM_SHA384",
  "TLS_AES_128_GCM_SHA256",
  "TLS_CHACHA20_POLY1305_SHA256",
  "TLS_AES_128_CCM_SHA256",
  "ECDHE-RSA-AES256-GCM-SHA384",
  "ECDHE-RSA-AES128-GCM-SHA256",
  "ECDHE-RSA-CHACHA20-POLY1305",
  "ECDHE-ECDSA-AES256-GCM-SHA384",
  "ECDHE-ECDSA-AES128-GCM-SHA256",
  "ECDHE-ECDSA-CHACHA20-POLY1305",
  "AES256-GCM-SHA384",
  "AES128-GCM-SHA256",
  "ECDHE-RSA-AES256-SHA384",
  "DES-CBC3-SHA",
];

export const DEFAULT_ALPN_CANDIDATES = ["h2", "http/1.1", "acme-tls/1"];

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

/**
 * Build TLS options for a read-only cipher/protocol inventory probe.
 * Certificate chain rejection is disabled so self-signed lab endpoints remain
 * observable; callers must already gate live probes with operator authorization.
 * `socket.authorized` is still recorded on the assessment result.
 */
function buildInventoryProbeTlsOptions(options: {
  host: string;
  port: number;
  timeoutMs: number;
  minVersion?: tls.SecureVersion;
  maxVersion?: tls.SecureVersion;
  ciphers?: string;
  servername?: string;
  alpnProtocols?: string[];
}): tls.ConnectionOptions {
  // Inventory-only TLS cipher/protocol probe (operator-authorized). Peer trust is
  // reported via socket.authorized and is never used as application TLS policy.
  // Semgrep: suppression must sit immediately above `return`.
  // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
  return {
    host: options.host,
    port: options.port,
    servername: options.servername ?? options.host,
    // Inventory-only: observe peer even when the chain is untrusted.

    // codeql[js/disabling-certificate-validation]: intentional authorized TLS inventory probe; not app TLS policy; socket.authorized still recorded
    rejectUnauthorized: false, // lgtm[js/disabling-certificate-validation]
    minVersion: options.minVersion,
    maxVersion: options.maxVersion,
    ciphers: options.ciphers,
    ALPNProtocols: options.alpnProtocols,
    timeout: options.timeoutMs,
  };
}

function connectOnce(options: {
  host: string;
  port: number;
  timeoutMs: number;
  minVersion?: tls.SecureVersion;
  maxVersion?: tls.SecureVersion;
  ciphers?: string;
  servername?: string;
  alpnProtocols?: string[];
}): Promise<{
  protocol?: string;
  cipher?: string;
  authorized: boolean;
  certRaw?: Buffer;
  peer: tls.DetailedPeerCertificate;
  alpn: string | false;
  sni?: string;
  ephemeralKeyInfo?: { type?: string; name?: string; size?: number };
}> {
  return new Promise((resolve, reject) => {
    // Cipher/protocol inventory for authorized probes must observe lab and
    // self-signed peers. This is not application TLS policy: peer trust is
    // reported via socket.authorized and never used as a trust decision here.
    // CodeQL: js/disabling-certificate-validation is excluded for this file in
    // .github/codeql/codeql-config.yml (intentional inventory probe).
    // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
    const probeTlsOptions = buildInventoryProbeTlsOptions(options);
    const socket = tls.connect(probeTlsOptions, () => {
      const peer = socket.getPeerCertificate(true);
      const eph = socket.getEphemeralKeyInfo?.() as
        | { type?: string; name?: string; size?: number }
        | object
        | undefined;
      const ephemeralKeyInfo =
        eph && typeof eph === "object" && "type" in eph && (eph as { type?: string }).type
          ? {
              type: String((eph as { type?: string }).type),
              name:
                "name" in eph && typeof (eph as { name?: string }).name === "string"
                  ? (eph as { name: string }).name
                  : undefined,
              size:
                "size" in eph && typeof (eph as { size?: number }).size === "number"
                  ? (eph as { size: number }).size
                  : undefined,
            }
          : undefined;
      resolve({
        protocol: socket.getProtocol() ?? undefined,
        cipher: socket.getCipher()?.name,
        authorized: socket.authorized,
        certRaw: peer.raw,
        peer,
        alpn: socket.alpnProtocol ?? false,
        sni: options.servername ?? options.host,
        ephemeralKeyInfo,
      });
      socket.end();
    });
    socket.on("error", reject);
    socket.setTimeout(options.timeoutMs, () => {
      socket.destroy();
      reject(new Error("TLS probe timeout"));
    });
  });
}

function certName(value: string | string[] | undefined, fallback: unknown): string {
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "string" && value.length > 0) return value;
  return typeof fallback === "string" ? fallback : JSON.stringify(fallback ?? {});
}

function describeCert(
  raw?: Buffer,
  peer?: tls.DetailedPeerCertificate,
):
  | {
      subject: string;
      issuer: string;
      validTo: string;
      publicKeyAlgorithm: string;
      fingerprintSha256?: string;
      rawDerBase64?: string;
    }
  | undefined {
  if (raw) {
    try {
      const x = new X509Certificate(raw);
      const pub = x.publicKey;
      return {
        subject: String(x.subject),
        issuer: String(x.issuer),
        validTo: new Date(x.validTo).toISOString(),
        publicKeyAlgorithm:
          pub.asymmetricKeyType === "rsa"
            ? `RSA-${pub.asymmetricKeyDetails?.modulusLength ?? "?"}`
            : pub.asymmetricKeyType === "ec"
              ? `EC-${pub.asymmetricKeyDetails?.namedCurve ?? "unknown"}`
              : String(pub.asymmetricKeyType),
        fingerprintSha256: x.fingerprint256?.replace(/:/g, "").toLowerCase(),
        rawDerBase64: raw.toString("base64"),
      };
    } catch {
      /* fall through */
    }
  }
  if (!peer) return undefined;
  return {
    subject: certName(peer.subject?.CN, peer.subject),
    issuer: certName(peer.issuer?.CN, peer.issuer),
    validTo: peer.valid_to ?? "",
    publicKeyAlgorithm: "unknown",
  };
}

/**
 * Authorized multi-connection TLS cipher/protocol/ALPN/SNI audit.
 * Uses the platform TLS stack only (no custom handshake implementation).
 * Enforces a connection budget and inter-probe delay to avoid disruptive testing.
 */
export async function assessTlsEndpoint(options: {
  host: string;
  port: number;
  timeoutMs?: number;
  maxConnections?: number;
  minIntervalMs?: number;
  protocols?: Array<"TLSv1.2" | "TLSv1.3">;
  ciphers?: string[];
  /** Override SNI (default: host). Extra names are probed under the connection budget. */
  sni?: string;
  /** Extra SNI names to matrix (host/sni always included once). */
  sniMatrix?: string[];
  /** ALPN protocols to offer on default/cipher probes and matrix. */
  alpn?: string[];
}): Promise<TlsEndpointAssessment> {
  const host = options.host;
  const port = options.port;
  const timeoutMs = options.timeoutMs ?? 5_000;
  const maxConnections = Math.min(options.maxConnections ?? 12, 20);
  const minIntervalMs = options.minIntervalMs ?? 150;
  const protocols = options.protocols ?? DEFAULT_PROTOCOLS;
  const dictionary = options.ciphers ?? DEFAULT_CIPHERS;
  const primarySni = options.sni ?? host;
  const alpnOffer = options.alpn?.length ? options.alpn : undefined;
  const alpnMatrixValues = [
    ...new Set([...(options.alpn ?? []), ...DEFAULT_ALPN_CANDIDATES]),
  ].slice(0, 4);
  const sniMatrixValues = [
    ...new Set([primarySni, ...(options.sniMatrix ?? []), "wrong.invalid.example"]),
  ].slice(0, 3);

  // Reserve slots: 1 default + protocols + remaining for ciphers/matrices
  const reserved = 1 + protocols.length + sniMatrixValues.length + alpnMatrixValues.length;
  const cipherSlots = Math.max(1, maxConnections - reserved);
  const ciphers = dictionary.slice(0, cipherSlots);

  let used = 0;
  const probes: CipherProbeResult[] = [];
  const sniMatrix: MatrixProbeResult[] = [];
  const alpnMatrix: MatrixProbeResult[] = [];
  const protocolsAccepted: string[] = [];
  const ciphersAccepted: string[] = [];
  const ciphersRejected: string[] = [];
  let certificate: TlsEndpointAssessment["observed"]["certificate"];
  let defaultNegotiation: TlsEndpointAssessment["observed"]["defaultNegotiation"];
  let hybridKexObserved = false;

  async function budgeted<T>(fn: () => Promise<T>): Promise<T | null> {
    if (used >= maxConnections) return null;
    if (used > 0) await sleep(minIntervalMs);
    used += 1;
    return fn();
  }

  // Default negotiation
  try {
    const def = await budgeted(() =>
      connectOnce({
        host,
        port,
        timeoutMs,
        servername: primarySni,
        alpnProtocols: alpnOffer,
      }),
    );
    if (def) {
      defaultNegotiation = {
        protocol: def.protocol,
        cipher: def.cipher,
        authorizedPeer: def.authorized,
        alpn: def.alpn,
        sni: def.sni,
        ephemeralKeyInfo: def.ephemeralKeyInfo,
      };
      certificate = describeCert(def.certRaw, def.peer);
      if (def.protocol) protocolsAccepted.push(def.protocol);
      if (def.cipher) ciphersAccepted.push(def.cipher);
      if (/kem|kyber|hybrid/i.test(def.cipher ?? "")) hybridKexObserved = true;
      probes.push({
        protocol: def.protocol ?? "default",
        cipher: def.cipher ?? "negotiated",
        accepted: true,
        sni: def.sni,
        alpn: def.alpn,
      });
    }
  } catch (err) {
    probes.push({
      protocol: "default",
      cipher: "*",
      accepted: false,
      error: err instanceof Error ? err.message : String(err),
      sni: primarySni,
    });
  }

  for (const proto of protocols) {
    try {
      const res = await budgeted(() =>
        connectOnce({
          host,
          port,
          timeoutMs,
          minVersion: proto,
          maxVersion: proto,
          servername: primarySni,
          alpnProtocols: alpnOffer,
        }),
      );
      if (!res) break;
      const ok = Boolean(res.protocol);
      probes.push({
        protocol: proto,
        cipher: res.cipher ?? "",
        accepted: ok,
        sni: res.sni,
        alpn: res.alpn,
      });
      if (ok && res.protocol && !protocolsAccepted.includes(res.protocol)) {
        protocolsAccepted.push(res.protocol);
      }
      if (res.cipher && !ciphersAccepted.includes(res.cipher)) {
        ciphersAccepted.push(res.cipher);
      }
    } catch (err) {
      probes.push({
        protocol: proto,
        cipher: "*",
        accepted: false,
        error: err instanceof Error ? err.message : String(err),
        sni: primarySni,
      });
    }
  }

  for (const cipher of ciphers) {
    try {
      const res = await budgeted(() =>
        connectOnce({
          host,
          port,
          timeoutMs,
          ciphers: cipher,
          minVersion: "TLSv1.2",
          maxVersion: "TLSv1.3",
          servername: primarySni,
          alpnProtocols: alpnOffer,
        }),
      );
      if (!res) break;
      const accepted = Boolean(res.cipher);
      probes.push({
        protocol: res.protocol ?? "any",
        cipher,
        accepted,
        sni: res.sni,
        alpn: res.alpn,
      });
      if (accepted) {
        if (res.cipher && !ciphersAccepted.includes(res.cipher)) {
          ciphersAccepted.push(res.cipher);
        }
      } else {
        ciphersRejected.push(cipher);
      }
    } catch (err) {
      ciphersRejected.push(cipher);
      probes.push({
        protocol: "any",
        cipher,
        accepted: false,
        error: err instanceof Error ? err.message : String(err),
        sni: primarySni,
      });
    }
  }

  for (const name of sniMatrixValues) {
    try {
      const res = await budgeted(() =>
        connectOnce({
          host,
          port,
          timeoutMs,
          servername: name,
          alpnProtocols: alpnOffer,
        }),
      );
      if (!res) break;
      sniMatrix.push({
        kind: "sni",
        value: name,
        accepted: Boolean(res.protocol),
        negotiatedAlpn: res.alpn,
      });
    } catch (err) {
      sniMatrix.push({
        kind: "sni",
        value: name,
        accepted: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  for (const proto of alpnMatrixValues) {
    try {
      const res = await budgeted(() =>
        connectOnce({
          host,
          port,
          timeoutMs,
          servername: primarySni,
          alpnProtocols: [proto],
        }),
      );
      if (!res) break;
      const negotiated =
        typeof res.alpn === "string" ? res.alpn === proto : false;
      alpnMatrix.push({
        kind: "alpn",
        value: proto,
        accepted: Boolean(res.protocol) && negotiated,
        negotiatedAlpn: res.alpn,
      });
    } catch (err) {
      alpnMatrix.push({
        kind: "alpn",
        value: proto,
        accepted: false,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return {
    host,
    port,
    authorized: true,
    readOnly: true,
    auditMode: "multi-connection-cipher-audit",
    connectionBudget: { maxConnections, used, minIntervalMs },
    observed: {
      protocolsAccepted: [...new Set(protocolsAccepted)],
      ciphersAccepted: [...new Set(ciphersAccepted)],
      ciphersRejected: [...new Set(ciphersRejected)],
      probes,
      sniMatrix,
      alpnMatrix,
      certificate,
      hybridKexObserved,
      defaultNegotiation,
    },
    configured: "not-applicable",
    cipherDictionarySize: dictionary.length,
    inferred: [
      "Accepted suites are those successfully negotiated under the connection budget — not an exhaustive IANA list.",
      "TLS 1.3 does not automatically provide post-quantum security.",
      hybridKexObserved
        ? "Hybrid/PQ-looking cipher name observed — verify vendor documentation."
        : "No hybrid/PQ KEX name observed in negotiated ciphers.",
      `SNI matrix probes: ${sniMatrix.filter((p) => p.accepted).length}/${sniMatrix.length} accepted.`,
      `ALPN matrix probes: ${alpnMatrix.filter((p) => p.accepted).length}/${alpnMatrix.length} negotiated.`,
    ],
    notes: [
      "Assessment only — no server configuration was modified.",
      "Uses Node.js/OpenSSL TLS stack (no custom handshake implementation).",
      `Connection budget ${used}/${maxConnections} with >=${minIntervalMs}ms spacing to reduce load.`,
      `Cipher dictionary size ${dictionary.length} (budget may slice probes).`,
      "Scope must be explicitly authorized at the CLI (--authorize YES --host).",
    ],
  };
}

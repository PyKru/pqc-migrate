import tls from "node:tls";
import { X509Certificate } from "node:crypto";

export interface CipherProbeResult {
  protocol: string;
  cipher: string;
  accepted: boolean;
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
    certificate?: {
      subject: string;
      issuer: string;
      validTo: string;
      publicKeyAlgorithm: string;
    };
    hybridKexObserved: boolean;
    defaultNegotiation?: {
      protocol?: string;
      cipher?: string;
      authorizedPeer: boolean;
    };
  };
  configured: "not-applicable";
  inferred: string[];
  notes: string[];
}

const DEFAULT_PROTOCOLS: Array<"TLSv1.2" | "TLSv1.3"> = ["TLSv1.3", "TLSv1.2"];

/** Conservative cipher probe list — Node OpenSSL names; not a custom handshake. */
const DEFAULT_CIPHERS = [
  "TLS_AES_256_GCM_SHA384",
  "TLS_AES_128_GCM_SHA256",
  "TLS_CHACHA20_POLY1305_SHA256",
  "ECDHE-RSA-AES256-GCM-SHA384",
  "ECDHE-RSA-AES128-GCM-SHA256",
  "ECDHE-ECDSA-AES256-GCM-SHA384",
  "AES256-GCM-SHA384",
];

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function connectOnce(options: {
  host: string;
  port: number;
  timeoutMs: number;
  minVersion?: tls.SecureVersion;
  maxVersion?: tls.SecureVersion;
  ciphers?: string;
}): Promise<{
  protocol?: string;
  cipher?: string;
  authorized: boolean;
  certRaw?: Buffer;
  peer: tls.DetailedPeerCertificate;
}> {
  return new Promise((resolve, reject) => {
    // Cipher/protocol inventory must observe peers with lab/self-signed certs.
    // Finding anchors on the connect options object, so ignore here (not app TLS policy).
    // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
    const probeTlsOptions: tls.ConnectionOptions = {
      host: options.host,
      port: options.port,
      servername: options.host,
      rejectUnauthorized: false, // nosemgrep: problem-based-packs.insecure-transport.js-node.bypass-tls-verification.bypass-tls-verification
      minVersion: options.minVersion,
      maxVersion: options.maxVersion,
      ciphers: options.ciphers,
      timeout: options.timeoutMs,
    };
    const socket = tls.connect(probeTlsOptions, () => {
      const peer = socket.getPeerCertificate(true);
      resolve({
        protocol: socket.getProtocol() ?? undefined,
        cipher: socket.getCipher()?.name,
        authorized: socket.authorized,
        certRaw: peer.raw,
        peer,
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
 * Authorized multi-connection TLS cipher/protocol audit.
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
}): Promise<TlsEndpointAssessment> {
  const host = options.host;
  const port = options.port;
  const timeoutMs = options.timeoutMs ?? 5_000;
  const maxConnections = Math.min(options.maxConnections ?? 12, 20);
  const minIntervalMs = options.minIntervalMs ?? 150;
  const protocols = options.protocols ?? DEFAULT_PROTOCOLS;
  const ciphers = (options.ciphers ?? DEFAULT_CIPHERS).slice(
    0,
    Math.max(1, maxConnections - protocols.length - 1),
  );

  let used = 0;
  const probes: CipherProbeResult[] = [];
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
      connectOnce({ host, port, timeoutMs }),
    );
    if (def) {
      defaultNegotiation = {
        protocol: def.protocol,
        cipher: def.cipher,
        authorizedPeer: def.authorized,
      };
      certificate = describeCert(def.certRaw, def.peer);
      if (def.protocol) protocolsAccepted.push(def.protocol);
      if (def.cipher) ciphersAccepted.push(def.cipher);
      if (/kem|kyber|hybrid/i.test(def.cipher ?? "")) hybridKexObserved = true;
      probes.push({
        protocol: def.protocol ?? "default",
        cipher: def.cipher ?? "negotiated",
        accepted: true,
      });
    }
  } catch (err) {
    probes.push({
      protocol: "default",
      cipher: "*",
      accepted: false,
      error: err instanceof Error ? err.message : String(err),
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
        }),
      );
      if (!res) break;
      const ok = Boolean(res.protocol);
      probes.push({
        protocol: proto,
        cipher: res.cipher ?? "",
        accepted: ok,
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
          // TLS1.3 ignores OpenSSL cipher strings differently; still attempt.
          ciphers: cipher,
          minVersion: "TLSv1.2",
          maxVersion: "TLSv1.3",
        }),
      );
      if (!res) break;
      const accepted = Boolean(res.cipher);
      probes.push({
        protocol: res.protocol ?? "any",
        cipher,
        accepted,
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
      certificate,
      hybridKexObserved,
      defaultNegotiation,
    },
    configured: "not-applicable",
    inferred: [
      "Accepted suites are those successfully negotiated under the connection budget — not an exhaustive IANA list.",
      "TLS 1.3 does not automatically provide post-quantum security.",
      hybridKexObserved
        ? "Hybrid/PQ-looking cipher name observed — verify vendor documentation."
        : "No hybrid/PQ KEX name observed in negotiated ciphers.",
    ],
    notes: [
      "Assessment only — no server configuration was modified.",
      "Uses Node.js/OpenSSL TLS stack (no custom handshake implementation).",
      `Connection budget ${used}/${maxConnections} with >=${minIntervalMs}ms spacing to reduce load.`,
      "Scope must be explicitly authorized at the CLI (--authorize YES --host).",
    ],
  };
}

import tls from "node:tls";
import { X509Certificate } from "node:crypto";

export interface TlsEndpointAssessment {
  host: string;
  port: number;
  authorized: true;
  readOnly: true;
  observed: {
    protocol?: string;
    cipher?: string;
    authorizedPeer: boolean;
    certificate?: {
      subject: string;
      issuer: string;
      validTo: string;
      publicKeyAlgorithm: string;
    };
  };
  configured: "not-applicable";
  inferred: string[];
  notes: string[];
}

/**
 * Authorized, scoped TLS endpoint observation.
 * Does not modify server configuration or implement custom handshake logic.
 * Requires explicit operator authorization at the CLI boundary.
 */
export function assessTlsEndpoint(options: {
  host: string;
  port: number;
  timeoutMs?: number;
}): Promise<TlsEndpointAssessment> {
  const { host, port } = options;
  const timeoutMs = options.timeoutMs ?? 8_000;

  return new Promise((resolve, reject) => {
    const socket = tls.connect(
      {
        host,
        port,
        servername: host,
        rejectUnauthorized: false,
        timeout: timeoutMs,
      },
      () => {
        const cert = socket.getPeerCertificate();
        let publicKeyAlgorithm = "unknown";
        let subject = cert.subject?.CN ?? JSON.stringify(cert.subject ?? {});
        let issuer = cert.issuer?.CN ?? JSON.stringify(cert.issuer ?? {});
        let validTo = cert.valid_to ?? "";
        try {
          if (cert.raw) {
            const x = new X509Certificate(cert.raw);
            const pub = x.publicKey;
            publicKeyAlgorithm =
              pub.asymmetricKeyType === "rsa"
                ? `RSA-${pub.asymmetricKeyDetails?.modulusLength ?? "?"}`
                : pub.asymmetricKeyType === "ec"
                  ? `EC-${pub.asymmetricKeyDetails?.namedCurve ?? "unknown"}`
                  : String(pub.asymmetricKeyType);
            subject = x.subject;
            issuer = x.issuer;
            validTo = new Date(x.validTo).toISOString();
          }
        } catch {
          /* keep peerCertificate fields */
        }

        const assessment: TlsEndpointAssessment = {
          host,
          port,
          authorized: true,
          readOnly: true,
          observed: {
            protocol: socket.getProtocol() ?? undefined,
            cipher: socket.getCipher()?.name,
            authorizedPeer: socket.authorized,
            certificate: cert
              ? { subject, issuer, validTo, publicKeyAlgorithm }
              : undefined,
          },
          configured: "not-applicable",
          inferred: [
            "Observed negotiated protocol/cipher from a single connection — not a full cipher-suite audit.",
            "TLS 1.3 does not automatically provide post-quantum security.",
          ],
          notes: [
            "Assessment only — no server configuration was modified.",
            "Connection uses Node.js TLS stack (no custom handshake).",
            "Limit frequency against production endpoints; scope was explicitly authorized.",
          ],
        };
        socket.end();
        resolve(assessment);
      },
    );

    socket.on("error", (err) => {
      reject(err);
    });
    socket.setTimeout(timeoutMs, () => {
      socket.destroy();
      reject(new Error(`TLS endpoint timeout after ${timeoutMs}ms`));
    });
  });
}

import { createHash, createPublicKey, X509Certificate } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";

export interface CertificateRecord {
  id: string;
  sourcePath: string;
  subject: string;
  issuer: string;
  serialNumber: string;
  validFrom: string;
  validTo: string;
  daysUntilExpiry: number;
  publicKeyAlgorithm: string;
  keySize?: number;
  fingerprintSha256: string;
  san: string[];
  pqCertificateLikelySupported: boolean;
  notes: string[];
}

export interface CertificateInventoryReport {
  scannedAt: string;
  rootPath: string;
  readOnly: true;
  certificates: CertificateRecord[];
  summary: {
    total: number;
    rsaCount: number;
    ecCount: number;
    expiringWithin90Days: number;
  };
}

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

/**
 * Read-only X.509 inventory. Never invalidates or replaces certificates.
 */
export async function inventoryCertificates(
  rootPath: string,
): Promise<CertificateInventoryReport> {
  const abs = path.resolve(rootPath);
  const files = await walk(abs);
  const certificates: CertificateRecord[] = [];

  for (const file of files) {
    if (!/\.(pem|crt|cer)$/i.test(file)) continue;
    let content: string;
    try {
      content = await fs.readFile(file, "utf8");
    } catch {
      continue;
    }
    if (!/BEGIN CERTIFICATE/i.test(content)) continue;

    try {
      const cert = new X509Certificate(content);
      // Node may already return a KeyObject from cert.publicKey.
      const pub =
        typeof cert.publicKey === "string" || Buffer.isBuffer(cert.publicKey)
          ? createPublicKey(cert.publicKey)
          : cert.publicKey;
      const keySize = pub.asymmetricKeyDetails?.modulusLength;
      const publicKeyAlgorithm =
        pub.asymmetricKeyType === "rsa"
          ? `RSA-${keySize ?? "?"}`
          : pub.asymmetricKeyType === "ec"
            ? `EC-${pub.asymmetricKeyDetails?.namedCurve ?? "unknown"}`
            : String(pub.asymmetricKeyType);

      const validTo = new Date(cert.validTo);
      const daysUntilExpiry = Math.ceil(
        (validTo.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
      );

      const notes = [
        "Certificate discovered read-only — framework will not replace or invalidate it.",
        "Post-quantum certificate algorithms may be unsupported by CAs, browsers, or TLS stacks.",
      ];
      if (daysUntilExpiry <= 90) {
        notes.push("Expires within 90 days — plan renewal separately from PQC cutover.");
      }

      certificates.push({
        id: createHash("sha256").update(cert.raw).digest("hex").slice(0, 16),
        sourcePath: file,
        subject: cert.subject,
        issuer: cert.issuer,
        serialNumber: cert.serialNumber,
        validFrom: new Date(cert.validFrom).toISOString(),
        validTo: validTo.toISOString(),
        daysUntilExpiry,
        publicKeyAlgorithm,
        keySize,
        fingerprintSha256: createHash("sha256").update(cert.raw).digest("hex"),
        san: cert.subjectAltName
          ? cert.subjectAltName.split(",").map((s) => s.trim())
          : [],
        // Conservative: classical certs are not assumed PQ-capable in trust stores.
        pqCertificateLikelySupported: false,
        notes,
      });
    } catch {
      // skip unparseable PEM
    }
  }

  return {
    scannedAt: new Date().toISOString(),
    rootPath: abs,
    readOnly: true,
    certificates,
    summary: {
      total: certificates.length,
      rsaCount: certificates.filter((c) => c.publicKeyAlgorithm.startsWith("RSA")).length,
      ecCount: certificates.filter((c) => c.publicKeyAlgorithm.startsWith("EC")).length,
      expiringWithin90Days: certificates.filter((c) => c.daysUntilExpiry <= 90).length,
    },
  };
}

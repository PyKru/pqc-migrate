import { createHash, createPublicKey, X509Certificate } from "node:crypto";
import { spawnSync } from "node:child_process";
import { promises as fs } from "node:fs";
import path from "node:path";

export interface CertificateRecord {
  id: string;
  sourcePath: string;
  encoding: "pem" | "der";
  subject: string;
  issuer: string;
  serialNumber: string;
  validFrom: string;
  validTo: string;
  daysUntilExpiry: number;
  /** Subject public-key algorithm (not interchangeable with issuer signature). */
  publicKeyAlgorithm: string;
  keySize?: number;
  publicExponent?: number;
  /** Issuer signature algorithm over this certificate (may differ from public-key alg). */
  signatureAlgorithm: string;
  fingerprintSha256: string;
  san: string[];
  basicConstraintsCA: boolean;
  keyUsage: string[];
  extendedKeyUsage: string[];
  confidence: "confirmed" | "inferred" | "unverified" | "unsupported";
  evidenceReference: string;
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
    derCount: number;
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

function signatureAlgorithmFromDer(der: Buffer): string {
  const r = spawnSync(
    "openssl",
    ["x509", "-inform", "DER", "-noout", "-text"],
    { input: der, encoding: "utf8" },
  );
  if (r.status !== 0 || !r.stdout) return "unknown";
  const m = r.stdout.match(/Signature Algorithm:\s*([A-Za-z0-9_-]+)/);
  return m?.[1] ?? "unknown";
}

function parseCertificate(
  sourcePath: string,
  raw: Buffer,
  encoding: "pem" | "der",
): CertificateRecord | null {
  try {
    const cert = new X509Certificate(raw);
    const pub =
      typeof cert.publicKey === "string" || Buffer.isBuffer(cert.publicKey)
        ? createPublicKey(cert.publicKey)
        : cert.publicKey;
    const details = pub.asymmetricKeyDetails;
    const keySize =
      details?.modulusLength ??
      (typeof details?.namedCurve === "string"
        ? undefined
        : details?.modulusLength);
    const publicExponent =
      typeof details?.publicExponent === "bigint"
        ? Number(details.publicExponent)
        : typeof details?.publicExponent === "number"
          ? details.publicExponent
          : undefined;

    const publicKeyAlgorithm =
      pub.asymmetricKeyType === "rsa"
        ? `RSA-${keySize ?? "?"}`
        : pub.asymmetricKeyType === "ec"
          ? `EC-${details?.namedCurve ?? "unknown"}`
          : String(pub.asymmetricKeyType);

    const validTo = new Date(cert.validTo);
    const daysUntilExpiry = Math.ceil(
      (validTo.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );

    const signatureAlgorithm = signatureAlgorithmFromDer(cert.raw);
    const keyUsage = [...(cert.keyUsage ?? [])];
    // Node may surface EKU OIDs via keyUsage; keep explicit EKU list when distinguishable.
    const extendedKeyUsage = keyUsage.filter((u) => u.includes("."));
    const classicalKeyUsage = keyUsage.filter((u) => !u.includes("."));

    const notes = [
      "Certificate discovered read-only — framework will not replace or invalidate it.",
      "Public-key algorithm and issuer signature algorithm are distinct fields.",
      "Post-quantum certificate algorithms may be unsupported by CAs, browsers, or TLS stacks.",
    ];
    if (daysUntilExpiry <= 90) {
      notes.push("Expires within 90 days — plan renewal separately from PQC cutover.");
    }
    if (/sha1|md5/i.test(signatureAlgorithm)) {
      notes.push("Deprecated signature algorithm detected on certificate.");
    }

    return {
      id: createHash("sha256").update(cert.raw).digest("hex").slice(0, 16),
      sourcePath,
      encoding,
      subject: cert.subject,
      issuer: cert.issuer,
      serialNumber: cert.serialNumber,
      validFrom: new Date(cert.validFrom).toISOString(),
      validTo: validTo.toISOString(),
      daysUntilExpiry,
      publicKeyAlgorithm,
      keySize: details?.modulusLength,
      publicExponent,
      signatureAlgorithm,
      fingerprintSha256: createHash("sha256").update(cert.raw).digest("hex"),
      san: cert.subjectAltName
        ? cert.subjectAltName.split(",").map((s) => s.trim())
        : [],
      basicConstraintsCA: Boolean(cert.ca),
      keyUsage: classicalKeyUsage.length ? classicalKeyUsage : keyUsage,
      extendedKeyUsage,
      confidence: "confirmed",
      evidenceReference: `${sourcePath}#x509-${encoding}`,
      pqCertificateLikelySupported: false,
      notes,
    };
  } catch {
    return null;
  }
}

/**
 * Read-only X.509 inventory (PEM + DER). Never invalidates or replaces certificates.
 */
export async function inventoryCertificates(
  rootPath: string,
): Promise<CertificateInventoryReport> {
  const abs = path.resolve(rootPath);
  const files = await walk(abs);
  const certificates: CertificateRecord[] = [];

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    if (![".pem", ".crt", ".cer", ".der"].includes(ext)) continue;

    let buf: Buffer;
    try {
      buf = await fs.readFile(file);
    } catch {
      continue;
    }

    const asUtf8 = buf.toString("utf8");
    if (/BEGIN CERTIFICATE/i.test(asUtf8)) {
      const rec = parseCertificate(file, Buffer.from(asUtf8, "utf8"), "pem");
      if (rec) certificates.push(rec);
      continue;
    }

    // DER / binary
    if (ext === ".der" || ext === ".cer" || ext === ".crt") {
      const rec = parseCertificate(file, buf, "der");
      if (rec) certificates.push(rec);
    }
  }

  return {
    scannedAt: new Date().toISOString(),
    rootPath: abs,
    readOnly: true,
    certificates,
    summary: {
      total: certificates.length,
      rsaCount: certificates.filter((c) => c.publicKeyAlgorithm.startsWith("RSA"))
        .length,
      ecCount: certificates.filter((c) => c.publicKeyAlgorithm.startsWith("EC"))
        .length,
      expiringWithin90Days: certificates.filter((c) => c.daysUntilExpiry <= 90)
        .length,
      derCount: certificates.filter((c) => c.encoding === "der").length,
    },
  };
}

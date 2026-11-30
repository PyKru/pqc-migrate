import { X509Certificate, createPublicKey } from "node:crypto";

export interface CertificateChainReport {
  ok: boolean;
  depth: number;
  subjects: string[];
  issuers: string[];
  rsaLeaves: number;
  notes: string[];
}

/**
 * Inspect a PEM bundle (leaf first). Does not contact network CAs.
 * Read-only — never replaces certificates.
 */
export function inspectCertificateChain(pemBundle: string): CertificateChainReport {
  const blocks =
    pemBundle.match(/-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g) ??
    [];
  const subjects: string[] = [];
  const issuers: string[] = [];
  let rsaLeaves = 0;
  const notes: string[] = [];

  for (const block of blocks) {
    try {
      const cert = new X509Certificate(block);
      subjects.push(cert.subject);
      issuers.push(cert.issuer);
      const pub =
        typeof cert.publicKey === "string" || Buffer.isBuffer(cert.publicKey)
          ? createPublicKey(cert.publicKey)
          : cert.publicKey;
      if (pub.asymmetricKeyType === "rsa") rsaLeaves += 1;
      const days =
        (new Date(cert.validTo).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      if (days < 30) notes.push(`${cert.subject} expires in ${Math.ceil(days)} days`);
    } catch (e) {
      notes.push(e instanceof Error ? e.message : String(e));
    }
  }

  if (blocks.length === 0) notes.push("No CERTIFICATE blocks found");
  if (blocks.length === 1) {
    notes.push("Single certificate — provide full chain for path validation in pilots");
  }

  return {
    ok: blocks.length > 0 && notes.every((n) => !/failed|error/i.test(n)),
    depth: blocks.length,
    subjects,
    issuers,
    rsaLeaves,
    notes,
  };
}

/**
 * Shared evidence-reference contract (CRI-TRANSFORM-01-B02).
 *
 * Parameter-light, capability-agnostic references for digests + trust class.
 * Does not reinterpret historical assurance verdicts; consumers bind their own
 * evidence stores to this shape when ready.
 */

export const CRI_EVIDENCE_REF_SCHEMA_VERSION = "cri-evidence-ref-1.0.0" as const;

export type EvidenceDigestAlgorithm = "sha256";

export interface EvidenceContentDigest {
  algorithm: EvidenceDigestAlgorithm;
  /** Lowercase hex digest. For sha256 this is 64 hex characters. */
  hex: string;
}

/**
 * Trust classification for an evidence pointer — not a certification claim.
 * `external_certified` requires independent external attestation artifacts;
 * this contract alone never implies that status.
 */
export type EvidenceTrustClass =
  | "locally_reproducible"
  | "operator_attested"
  | "external_certified"
  | "unknown";

export interface EvidenceReference {
  schemaVersion: typeof CRI_EVIDENCE_REF_SCHEMA_VERSION;
  id: string;
  kind: string;
  digest: EvidenceContentDigest;
  /** Optional repo- or store-relative path; never a secret material path. */
  sourcePath?: string;
  trustClass: EvidenceTrustClass;
  createdAt?: string;
}

const SHA256_HEX = /^[0-9a-f]{64}$/;

export function isSha256Hex(hex: string): boolean {
  return SHA256_HEX.test(hex);
}

export function assertSha256Hex(hex: string): string {
  const normalized = hex.trim().toLowerCase();
  if (!isSha256Hex(normalized)) {
    throw new Error("Evidence digest must be a 64-char lowercase sha256 hex string");
  }
  return normalized;
}

export function createEvidenceContentDigest(hex: string): EvidenceContentDigest {
  return { algorithm: "sha256", hex: assertSha256Hex(hex) };
}

export function createEvidenceReference(input: {
  id: string;
  kind: string;
  digestHex: string;
  sourcePath?: string;
  trustClass?: EvidenceTrustClass;
  createdAt?: string;
}): EvidenceReference {
  if (!input.id.trim()) throw new Error("EvidenceReference.id is required");
  if (!input.kind.trim()) throw new Error("EvidenceReference.kind is required");
  return {
    schemaVersion: CRI_EVIDENCE_REF_SCHEMA_VERSION,
    id: input.id.trim(),
    kind: input.kind.trim(),
    digest: createEvidenceContentDigest(input.digestHex),
    sourcePath: input.sourcePath,
    trustClass: input.trustClass ?? "locally_reproducible",
    createdAt: input.createdAt,
  };
}

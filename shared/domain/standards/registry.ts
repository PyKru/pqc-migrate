/**
 * Shared standards registry seed (CRI-TRANSFORM-01-B06).
 *
 * Catalogs published cryptographic standards identifiers for shared use.
 * Does not claim product certification, FIPS 140-3 module validation, or
 * regulatory approval. Full algorithm records remain in
 * `core/algorithm-registry` until a later extraction grant.
 */

export const CRI_STANDARDS_REGISTRY_SCHEMA_VERSION =
  "cri-standards-registry-1.0.0" as const;

export type StandardAuthority = "NIST" | "IETF" | "ISO" | "other";

export type StandardPublicationStatus =
  | "published"
  | "draft"
  | "superseded"
  | "informative";

export interface StandardRef {
  schemaVersion: typeof CRI_STANDARDS_REGISTRY_SCHEMA_VERSION;
  /** Stable id, e.g. `FIPS-203`. */
  id: string;
  authority: StandardAuthority;
  title: string;
  status: StandardPublicationStatus;
  /** Operator-facing note — never a certification claim. */
  notes?: string;
}

export const SHARED_STANDARDS_SEED: readonly StandardRef[] = [
  {
    schemaVersion: CRI_STANDARDS_REGISTRY_SCHEMA_VERSION,
    id: "FIPS-203",
    authority: "NIST",
    title: "Module-Lattice-Based Key-Encapsulation Mechanism Standard",
    status: "published",
    notes: "ML-KEM parameter sets; not a product FIPS 140-3 validation.",
  },
  {
    schemaVersion: CRI_STANDARDS_REGISTRY_SCHEMA_VERSION,
    id: "FIPS-204",
    authority: "NIST",
    title: "Module-Lattice-Based Digital Signature Standard",
    status: "published",
    notes: "ML-DSA parameter sets; not a product certification.",
  },
  {
    schemaVersion: CRI_STANDARDS_REGISTRY_SCHEMA_VERSION,
    id: "FIPS-205",
    authority: "NIST",
    title: "Stateless Hash-Based Digital Signature Standard",
    status: "published",
    notes: "SLH-DSA; evaluate niche use — not a default app signature claim.",
  },
  {
    schemaVersion: CRI_STANDARDS_REGISTRY_SCHEMA_VERSION,
    id: "SP-800-56B",
    authority: "NIST",
    title: "Recommendation for Pair-Wise Key Establishment Using Integer Factorization Cryptography",
    status: "published",
    notes: "Classical RSA key-transport guidance still relevant during hybrid transition.",
  },
] as const;

const BY_ID = new Map(SHARED_STANDARDS_SEED.map((s) => [s.id, s]));

export function getStandardById(id: string): StandardRef | undefined {
  return BY_ID.get(id.trim());
}

export function listPublishedStandards(): StandardRef[] {
  return SHARED_STANDARDS_SEED.filter((s) => s.status === "published").map((s) => ({
    ...s,
  }));
}

/**
 * Map free-text algorithm-registry `standard` fields onto shared ids when known.
 * Unknown strings return undefined — do not invent standards.
 */
export function mapAlgorithmStandardLabel(label: string): string | undefined {
  const n = label.trim().toUpperCase();
  if (n.includes("FIPS 203") || n.startsWith("FIPS-203")) return "FIPS-203";
  if (n.includes("FIPS 204") || n.startsWith("FIPS-204")) return "FIPS-204";
  if (n.includes("FIPS 205") || n.startsWith("FIPS-205")) return "FIPS-205";
  if (n.includes("800-56B") || n.includes("SP 800-56B")) return "SP-800-56B";
  return undefined;
}

/** Catalog membership never implies product certification or regulatory approval. */
export function standardImpliesProductCertification(_standard: StandardRef): false {
  return false;
}

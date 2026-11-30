/**
 * Algorithm identifier classification for recommendations and dispatch gates.
 * Standardization is inferred from NIST registry / known tables — never from
 * a provider listing a string name alone.
 */

export type AlgorithmClassification =
  | "nist-standardized"
  | "experimental"
  | "historical-deprecated"
  | "unsupported";

export interface ClassifiedAlgorithm {
  id: string;
  classification: AlgorithmClassification;
  role: "kem" | "signature" | "other";
  preferredSuccessor?: string;
  notes: string[];
}

/** NIST FIPS 203/204/205 family identifiers (canonical). */
const NIST_STANDARDIZED: Record<string, ClassifiedAlgorithm> = {
  "ML-KEM-512": {
    id: "ML-KEM-512",
    classification: "nist-standardized",
    role: "kem",
    notes: ["FIPS 203"],
  },
  "ML-KEM-768": {
    id: "ML-KEM-768",
    classification: "nist-standardized",
    role: "kem",
    notes: ["FIPS 203 — default KEM recommendation"],
  },
  "ML-KEM-1024": {
    id: "ML-KEM-1024",
    classification: "nist-standardized",
    role: "kem",
    notes: ["FIPS 203"],
  },
  "ML-DSA-44": {
    id: "ML-DSA-44",
    classification: "nist-standardized",
    role: "signature",
    notes: ["FIPS 204"],
  },
  "ML-DSA-65": {
    id: "ML-DSA-65",
    classification: "nist-standardized",
    role: "signature",
    notes: ["FIPS 204 — default signature recommendation"],
  },
  "ML-DSA-87": {
    id: "ML-DSA-87",
    classification: "nist-standardized",
    role: "signature",
    notes: ["FIPS 204"],
  },
  "SLH-DSA-SHA2-128s": {
    id: "SLH-DSA-SHA2-128s",
    classification: "nist-standardized",
    role: "signature",
    notes: ["FIPS 205 parameter set example"],
  },
  "SLH-DSA": {
    id: "SLH-DSA",
    classification: "nist-standardized",
    role: "signature",
    notes: ["FIPS 205 family name — select a concrete parameter set for ops"],
  },
};

/** Pre-standard / research names — never auto-dispatch. */
const EXPERIMENTAL: Record<string, ClassifiedAlgorithm> = {
  sntrup761: {
    id: "sntrup761",
    classification: "experimental",
    role: "kem",
    notes: ["OQS/OpenSSH interop testing; not NIST FIPS"],
  },
  "sntrup761x25519-sha512": {
    id: "sntrup761x25519-sha512",
    classification: "experimental",
    role: "kem",
    notes: ["Hybrid SSH KEX; experimental relative to NIST FIPS names"],
  },
  FrodoKEM: {
    id: "FrodoKEM",
    classification: "experimental",
    role: "kem",
    notes: ["Not a NIST FIPS standardized identifier for default recommendations"],
  },
};

/** Historical names superseded by NIST identifiers. */
const HISTORICAL: Record<string, ClassifiedAlgorithm> = {
  Kyber512: {
    id: "Kyber512",
    classification: "historical-deprecated",
    role: "kem",
    preferredSuccessor: "ML-KEM-512",
    notes: ["Pre-standard CRYSTALS-Kyber name"],
  },
  Kyber768: {
    id: "Kyber768",
    classification: "historical-deprecated",
    role: "kem",
    preferredSuccessor: "ML-KEM-768",
    notes: ["Pre-standard CRYSTALS-Kyber name"],
  },
  Kyber1024: {
    id: "Kyber1024",
    classification: "historical-deprecated",
    role: "kem",
    preferredSuccessor: "ML-KEM-1024",
    notes: ["Pre-standard CRYSTALS-Kyber name"],
  },
  Dilithium2: {
    id: "Dilithium2",
    classification: "historical-deprecated",
    role: "signature",
    preferredSuccessor: "ML-DSA-44",
    notes: ["Pre-standard CRYSTALS-Dilithium name"],
  },
  Dilithium3: {
    id: "Dilithium3",
    classification: "historical-deprecated",
    role: "signature",
    preferredSuccessor: "ML-DSA-65",
    notes: ["Pre-standard CRYSTALS-Dilithium name"],
  },
  Dilithium5: {
    id: "Dilithium5",
    classification: "historical-deprecated",
    role: "signature",
    preferredSuccessor: "ML-DSA-87",
    notes: ["Pre-standard CRYSTALS-Dilithium name"],
  },
};

export function classifyAlgorithmIdentifier(id: string): AlgorithmClassification {
  return describeAlgorithmIdentifier(id).classification;
}

export function describeAlgorithmIdentifier(id: string): ClassifiedAlgorithm {
  const key = id.trim();
  if (NIST_STANDARDIZED[key]) return NIST_STANDARDIZED[key]!;
  if (HISTORICAL[key]) return HISTORICAL[key]!;
  if (EXPERIMENTAL[key]) return EXPERIMENTAL[key]!;
  // Case-insensitive historical/experimental lookup
  const lower = key.toLowerCase();
  for (const table of [HISTORICAL, EXPERIMENTAL, NIST_STANDARDIZED]) {
    for (const [k, v] of Object.entries(table)) {
      if (k.toLowerCase() === lower) return v;
    }
  }
  return {
    id: key,
    classification: "unsupported",
    role: "other",
    notes: [
      "Identifier not in NIST-standardized / known experimental / historical tables — do not infer standardization from a provider name alone",
    ],
  };
}

export function listClassifiedAlgorithms(): {
  nistStandardized: ClassifiedAlgorithm[];
  experimental: ClassifiedAlgorithm[];
  historicalDeprecated: ClassifiedAlgorithm[];
} {
  return {
    nistStandardized: Object.values(NIST_STANDARDIZED),
    experimental: Object.values(EXPERIMENTAL),
    historicalDeprecated: Object.values(HISTORICAL),
  };
}

/** Algorithms allowed for automatic noble dispatch in v0.1.0. */
export function isDispatchAllowedAlgorithm(id: string): boolean {
  return classifyAlgorithmIdentifier(id) === "nist-standardized";
}

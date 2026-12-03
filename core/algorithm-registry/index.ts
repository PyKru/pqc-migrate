export type AlgorithmFamily =
  | "kem"
  | "signature"
  | "key-transport"
  | "aead"
  | "kdf";

export type AlgorithmStatus = "approved" | "legacy-supported" | "evaluation";

export interface AlgorithmRecord {
  id: string;
  family: AlgorithmFamily;
  standard: string;
  status: AlgorithmStatus;
  /** Quantum-relevant security notes for operators — not a certification. */
  notes: string;
}

export const ALGORITHM_REGISTRY: AlgorithmRecord[] = [
  {
    id: "ML-KEM-512",
    family: "kem",
    standard: "FIPS 203",
    status: "approved",
    notes: "Category 1 KEM; prefer 768+ for long-lived enterprise data.",
  },
  {
    id: "ML-KEM-768",
    family: "kem",
    standard: "FIPS 203",
    status: "approved",
    notes: "Default PQC KEM for hybrid key establishment.",
  },
  {
    id: "ML-KEM-1024",
    family: "kem",
    standard: "FIPS 203",
    status: "approved",
    notes: "Highest ML-KEM parameter set in FIPS 203.",
  },
  {
    id: "ML-DSA-44",
    family: "signature",
    standard: "FIPS 204",
    status: "approved",
    notes: "Category 2 signature parameter set.",
  },
  {
    id: "ML-DSA-65",
    family: "signature",
    standard: "FIPS 204",
    status: "approved",
    notes: "Default PQC signature algorithm.",
  },
  {
    id: "ML-DSA-87",
    family: "signature",
    standard: "FIPS 204",
    status: "approved",
    notes: "Highest ML-DSA parameter set in FIPS 204.",
  },
  {
    id: "SLH-DSA-SHA2-128s",
    family: "signature",
    standard: "FIPS 205",
    status: "evaluation",
    notes: "Hash-based signature; evaluate for firmware/code-signing niches.",
  },
  {
    id: "X25519+ML-KEM-768",
    family: "kem",
    standard: "FIPS 203 + RFC 7748 / IETF hybrid-KEM guidance",
    status: "approved",
    notes:
      "Hybrid key establishment via HKDF combiner (not naive secret concatenation).",
  },
  {
    id: "RSA-OAEP-SHA256",
    family: "key-transport",
    standard: "PKCS #1 / SP 800-56B",
    status: "legacy-supported",
    notes:
      "Supported for coexistence. RSA is vulnerable to sufficiently capable quantum computers.",
  },
  {
    id: "RSA-PSS-SHA256",
    family: "signature",
    standard: "PKCS #1 / FIPS 186-5",
    status: "legacy-supported",
    notes: "Legacy signatures during dual-sign transition.",
  },
  {
    id: "AES-256-GCM",
    family: "aead",
    standard: "SP 800-38D",
    status: "approved",
    notes: "Symmetric AEAD for envelope payloads.",
  },
  {
    id: "HKDF-SHA256",
    family: "kdf",
    standard: "SP 800-56C",
    status: "approved",
    notes: "Derives wrapping keys from KEM shared secrets.",
  },
];

export function getAlgorithm(id: string): AlgorithmRecord | undefined {
  return ALGORITHM_REGISTRY.find((a) => a.id === id);
}

export function listByFamily(family: AlgorithmFamily): AlgorithmRecord[] {
  return ALGORITHM_REGISTRY.filter((a) => a.family === family);
}

export function assertApprovedOrLegacy(id: string): AlgorithmRecord {
  const record = getAlgorithm(id);
  if (!record) {
    throw new Error(`Unknown algorithm: ${id}`);
  }
  if (record.status === "evaluation") {
    throw new Error(
      `${id} is evaluation-only in this build; select an approved algorithm`,
    );
  }
  return record;
}

/** Shared standards registry façade (CRI-TRANSFORM-01-B06). */
export {
  CRI_STANDARDS_REGISTRY_SCHEMA_VERSION,
  SHARED_STANDARDS_SEED,
  getStandardById,
  listPublishedStandards,
  mapAlgorithmStandardLabel,
  standardImpliesProductCertification,
} from "./standards";
export type {
  StandardAuthority,
  StandardPublicationStatus,
  StandardRef,
} from "./standards";

/** Shared hybrid composition binding for registry hybrids (CRI-TRANSFORM-01-B11). */
export { hybridCompositionForAlgorithm } from "./hybrid";


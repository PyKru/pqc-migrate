/**
 * Optional Open Quantum Safe (OQS) capability discovery.
 * Composes existing openssl-provider detection — does not ship liboqs,
 * does not claim FIPS, and does not alter default migration recommendations.
 */
import {
  detectOpenSslPqModule,
  opensslPqInteropCell,
  type OpenSslPqInteropCell,
  type OpenSslPqModuleDetection,
} from "../../providers/openssl-provider";
import { ALGORITHM_REGISTRY } from "../../algorithm-registry";

export type OqsAlgorithmClass = "standardized" | "experimental" | "unknown";

export interface OqsAlgorithmRecord {
  id: string;
  class: OqsAlgorithmClass;
  role: "kem" | "signature" | "other";
  notes: string[];
}

export interface OqsCapabilityReport {
  detectedAt: string;
  openSslPq: OpenSslPqModuleDetection;
  interopCell: OpenSslPqInteropCell;
  /** Algorithms PQC Migrate may recommend by default (NIST FIPS names). */
  standardizedInRegistry: OqsAlgorithmRecord[];
  /**
   * Experimental / non-default identifiers that must never silently replace
   * standardized recommendations.
   */
  experimentalNotInDefaultRecommendations: OqsAlgorithmRecord[];
  claims: {
    fipsCertified: false;
    productionRecommendedByOqsUpstream: false;
    liveInteropVerified: boolean;
    status: "simulated" | "detected" | "verified" | "absent";
  };
  notes: string[];
}

const STANDARDIZED_IDS = new Set([
  "ML-KEM-512",
  "ML-KEM-768",
  "ML-KEM-1024",
  "ML-DSA-44",
  "ML-DSA-65",
  "ML-DSA-87",
  "SLH-DSA",
]);

/** Known experimental / transitional names that must not become default advice. */
const EXPERIMENTAL_EXAMPLES: OqsAlgorithmRecord[] = [
  {
    id: "sntrup761",
    class: "experimental",
    role: "kem",
    notes: [
      "Present in some OQS/OpenSSH builds for interop testing; not a NIST FIPS algorithm",
    ],
  },
  {
    id: "Kyber768",
    class: "experimental",
    role: "kem",
    notes: [
      "Pre-standard name; prefer ML-KEM-768 (FIPS 203) in recommendations",
    ],
  },
  {
    id: "Dilithium3",
    class: "experimental",
    role: "signature",
    notes: [
      "Pre-standard name; prefer ML-DSA-65 (FIPS 204) in recommendations",
    ],
  },
];

function classifyRegistryAlgorithms(): OqsAlgorithmRecord[] {
  const out: OqsAlgorithmRecord[] = [];
  for (const meta of ALGORITHM_REGISTRY) {
    if (
      !STANDARDIZED_IDS.has(meta.id) &&
      !meta.id.startsWith("ML-") &&
      !meta.id.startsWith("SLH-")
    ) {
      continue;
    }
    const role =
      meta.family === "kem"
        ? "kem"
        : meta.family === "signature"
          ? "signature"
          : "other";
    out.push({
      id: meta.id,
      class: meta.status === "approved" ? "standardized" : "experimental",
      role,
      notes: [`${meta.standard}: ${meta.notes}`],
    });
  }
  for (const id of STANDARDIZED_IDS) {
    if (!out.some((r) => r.id === id)) {
      out.push({
        id,
        class: "standardized",
        role: id.startsWith("ML-KEM") ? "kem" : "signature",
        notes: ["Canonical NIST FIPS family name for recommendations"],
      });
    }
  }
  return out;
}

/**
 * Discover OQS/OpenSSL PQ presence and record capability honesty.
 * Safe when openssl / OQS absent.
 */
export function discoverOqsCapabilities(): OqsCapabilityReport {
  const openSslPq = detectOpenSslPqModule();
  const interopCell = opensslPqInteropCell();
  const notes = [
    ...openSslPq.notes,
    "OQS upstream documents research/prototyping caution — PQC Migrate never treats OQS detection as FIPS certification.",
    "Default migration recommendations continue to use NIST ML-KEM / ML-DSA identifiers via the local provider boundary.",
  ];

  let status: OqsCapabilityReport["claims"]["status"] = "absent";
  if (interopCell.status === "pass") status = "verified";
  else if (interopCell.status === "detected" || openSslPq.present) status = "detected";
  else status = "absent";

  return {
    detectedAt: new Date().toISOString(),
    openSslPq,
    interopCell,
    standardizedInRegistry: classifyRegistryAlgorithms(),
    experimentalNotInDefaultRecommendations: EXPERIMENTAL_EXAMPLES,
    claims: {
      fipsCertified: false,
      productionRecommendedByOqsUpstream: false,
      liveInteropVerified: interopCell.status === "pass",
      status,
    },
    notes,
  };
}

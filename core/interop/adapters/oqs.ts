/**
 * Optional Open Quantum Safe (OQS) *ecosystem capability* discovery.
 *
 * Boundary (v0.1.0 — intentional):
 * - This module DETECTS OpenSSL/oqs-provider presence and classifies algorithms.
 * - It does NOT execute ML-KEM/ML-DSA via OQS.
 * - It does NOT change cryptographic dispatch (noble remains active).
 * - It does NOT claim FIPS 140-3 certification.
 */
import {
  detectOpenSslPqModule,
  opensslPqInteropCell,
  type OpenSslPqInteropCell,
  type OpenSslPqModuleDetection,
} from "../../providers/openssl-provider";
import {
  ACTIVE_PQC_EXECUTION_BACKEND,
  getActivePqcExecutionBackend,
  type ActiveExecutionBackend,
} from "../../providers/execution-backend";
import {
  listClassifiedAlgorithms,
  type ClassifiedAlgorithm,
} from "../algorithm-classification";
import { getProvider } from "../../providers/noble-provider";

export type OqsAlgorithmClass =
  | "nist-standardized"
  | "experimental"
  | "historical-deprecated"
  | "unsupported";

export interface OqsAlgorithmRecord {
  id: string;
  class: OqsAlgorithmClass;
  role: "kem" | "signature" | "other";
  preferredSuccessor?: string;
  notes: string[];
}

export interface OqsCapabilityReport {
  detectedAt: string;
  /**
   * Ecosystem detection only. Independent of activeExecutionBackend.
   * Presence of OQS here must never be read as "OQS executed crypto."
   */
  ecosystem: {
    openSslPq: OpenSslPqModuleDetection;
    interopCell: OpenSslPqInteropCell;
  };
  /** Backend that will run PQC ops if you call getProvider() / selftest now. */
  activeExecutionBackend: ActiveExecutionBackend;
  /** Always equal to ACTIVE_PQC_EXECUTION_BACKEND in v0.1.0. */
  activeExecutionBackendId: typeof ACTIVE_PQC_EXECUTION_BACKEND;
  /** Explicit invariant for evaluators. */
  dispatchUnaffectedByThisProbe: true;
  algorithmCatalog: {
    nistStandardized: OqsAlgorithmRecord[];
    experimental: OqsAlgorithmRecord[];
    historicalDeprecated: OqsAlgorithmRecord[];
  };
  claims: {
    fipsCertified: false;
    fips1403ModuleValidated: false;
    productionRecommendedByOqsUpstream: false;
    liveInteropVerified: boolean;
    oqsIsExecutionBackend: false;
    status: "simulated" | "detected" | "verified" | "absent";
  };
  notes: string[];
}

function toRecords(
  items: ClassifiedAlgorithm[],
  classification: OqsAlgorithmClass,
): OqsAlgorithmRecord[] {
  return items.map((a) => ({
    id: a.id,
    class: classification,
    role: a.role,
    preferredSuccessor: a.preferredSuccessor,
    notes: a.notes,
  }));
}

/**
 * Discover OQS/OpenSSL PQ presence and record capability honesty.
 * Safe when openssl / OQS absent. Never mutates provider registry or dispatch.
 */
export function discoverOqsCapabilities(options?: {
  /** Inject detection for tests — does not change dispatch. */
  openSslPq?: OpenSslPqModuleDetection;
  interopCell?: OpenSslPqInteropCell;
}): OqsCapabilityReport {
  const providerBefore = getProvider().id;
  const openSslPq = options?.openSslPq ?? detectOpenSslPqModule();
  const interopCell = options?.interopCell ?? opensslPqInteropCell();
  const active = getActivePqcExecutionBackend();
  const catalog = listClassifiedAlgorithms();

  const notes = [
    ...openSslPq.notes,
    "BOUNDARY: This report is ecosystem capability detection only.",
    `BOUNDARY: Active PQC execution backend remains '${ACTIVE_PQC_EXECUTION_BACKEND}' (legacy alias 'noble-fips-algorithms' = same noble path, not FIPS 140-3).`,
    "BOUNDARY: OQS detection never switches encapsulate/sign/verify dispatch in v0.1.0.",
    "OQS upstream documents research/prototyping caution — detection is not FIPS certification.",
    "Do not infer NIST standardization from an OQS/provider algorithm string alone — see algorithmCatalog classifications.",
  ];

  let status: OqsCapabilityReport["claims"]["status"] = "absent";
  if (interopCell.status === "pass") status = "verified";
  else if (interopCell.status === "detected" || openSslPq.present)
    status = "detected";

  const providerAfter = getProvider().id;
  if (providerBefore !== providerAfter) {
    notes.push(
      `WARNING: provider id changed during probe (${providerBefore} → ${providerAfter}) — unexpected in v0.1.0`,
    );
  }

  return {
    detectedAt: new Date().toISOString(),
    ecosystem: { openSslPq, interopCell },
    activeExecutionBackend: active,
    activeExecutionBackendId: ACTIVE_PQC_EXECUTION_BACKEND,
    dispatchUnaffectedByThisProbe: true,
    algorithmCatalog: {
      nistStandardized: toRecords(
        catalog.nistStandardized,
        "nist-standardized",
      ),
      experimental: toRecords(catalog.experimental, "experimental"),
      historicalDeprecated: toRecords(
        catalog.historicalDeprecated,
        "historical-deprecated",
      ),
    },
    claims: {
      fipsCertified: false,
      fips1403ModuleValidated: false,
      productionRecommendedByOqsUpstream: false,
      liveInteropVerified: interopCell.status === "pass",
      oqsIsExecutionBackend: false,
      status,
    },
    notes,
  };
}

/** @deprecated Use algorithmCatalog; retained for older adapter test field names. */
export function discoverOqsCapabilitiesLegacyShape(): OqsCapabilityReport & {
  standardizedInRegistry: OqsAlgorithmRecord[];
  experimentalNotInDefaultRecommendations: OqsAlgorithmRecord[];
  openSslPq: OpenSslPqModuleDetection;
  interopCell: OpenSslPqInteropCell;
} {
  const r = discoverOqsCapabilities();
  return {
    ...r,
    openSslPq: r.ecosystem.openSslPq,
    interopCell: r.ecosystem.interopCell,
    standardizedInRegistry: r.algorithmCatalog.nistStandardized,
    experimentalNotInDefaultRecommendations: [
      ...r.algorithmCatalog.experimental,
      ...r.algorithmCatalog.historicalDeprecated,
    ],
  };
}

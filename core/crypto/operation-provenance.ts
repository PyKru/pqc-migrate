/**
 * Operation-level provenance for PQC cryptographic calls.
 * Reports the backend that actually executed — never OQS when noble ran.
 */
import { getProvider } from "../providers/noble-provider";
import {
  ACTIVE_PQC_EXECUTION_BACKEND,
  getActivePqcExecutionBackend,
} from "../providers/execution-backend";
import {
  classifyAlgorithmIdentifier,
  type AlgorithmClassification,
} from "../interop/algorithm-classification";

export type CryptoOperationKind =
  | "kem-keygen"
  | "kem-encapsulate"
  | "kem-decapsulate"
  | "sig-keygen"
  | "sig-sign"
  | "sig-verify";

export interface CryptoOperationProvenance {
  at: string;
  operation: CryptoOperationKind;
  algorithm: string;
  parameterSet: string;
  classification: AlgorithmClassification;
  /** Actual execution backend (dispatch), not ecosystem detection. */
  backend: typeof ACTIVE_PQC_EXECUTION_BACKEND;
  providerBundleId: string;
  providerVersion: string | null;
  library: string;
  libraryVersion: string | null;
  fips1403ModuleValidated: false;
  outcome: "ok" | "error" | "rejected";
  detail: string;
}

export interface ProvenanceRunOptions {
  algorithm: string;
  operation: CryptoOperationKind;
  run: () => void;
}

/**
 * Execute a callback and return provenance naming the *active* backend.
 * Rejects unsupported / experimental identifiers that must not auto-dispatch.
 */
export function runWithOperationProvenance(
  options: ProvenanceRunOptions,
): CryptoOperationProvenance {
  const at = new Date().toISOString();
  const backend = getActivePqcExecutionBackend();
  const classification = classifyAlgorithmIdentifier(options.algorithm);

  if (
    classification === "experimental" ||
    classification === "historical-deprecated" ||
    classification === "unsupported"
  ) {
    return {
      at,
      operation: options.operation,
      algorithm: options.algorithm,
      parameterSet: options.algorithm,
      classification,
      backend: ACTIVE_PQC_EXECUTION_BACKEND,
      providerBundleId: backend.providerBundleId,
      providerVersion: backend.libraryVersion,
      library: backend.library,
      libraryVersion: backend.libraryVersion,
      fips1403ModuleValidated: false,
      outcome: "rejected",
      detail: `Refused automatic dispatch for ${classification} algorithm id "${options.algorithm}"`,
    };
  }

  try {
    options.run();
    const provider = getProvider();
    return {
      at,
      operation: options.operation,
      algorithm: options.algorithm,
      parameterSet: options.algorithm,
      classification,
      backend: ACTIVE_PQC_EXECUTION_BACKEND,
      providerBundleId: provider.id,
      providerVersion: backend.libraryVersion,
      library: backend.library,
      libraryVersion: backend.libraryVersion,
      fips1403ModuleValidated: false,
      outcome: "ok",
      detail: `Executed via ${provider.id} / ${backend.library}`,
    };
  } catch (e) {
    return {
      at,
      operation: options.operation,
      algorithm: options.algorithm,
      parameterSet: options.algorithm,
      classification,
      backend: ACTIVE_PQC_EXECUTION_BACKEND,
      providerBundleId: backend.providerBundleId,
      providerVersion: backend.libraryVersion,
      library: backend.library,
      libraryVersion: backend.libraryVersion,
      fips1403ModuleValidated: false,
      outcome: "error",
      detail: e instanceof Error ? e.message : String(e),
    };
  }
}

/** Snapshot used by self-tests / evidence — always names noble when noble ran. */
export function describeDispatchProvenance(): {
  activeBackend: ReturnType<typeof getActivePqcExecutionBackend>;
  defaultProviderId: string;
} {
  return {
    activeBackend: getActivePqcExecutionBackend(),
    defaultProviderId: getProvider().id,
  };
}

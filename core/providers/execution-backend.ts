/**
 * Active PQC execution backend identity.
 *
 * Canonical id: `noble-post-quantum` — @noble/post-quantum JS implementation
 * of NIST FIPS 203/204 *algorithm families*.
 *
 * Legacy alias `noble-fips-algorithms` meant the same thing historically and
 * MUST NOT be read as FIPS 140-3 module validation evidence.
 *
 * OQS / oqs-provider detection never changes this value in v0.1.0.
 */
export const ACTIVE_PQC_EXECUTION_BACKEND = "noble-post-quantum" as const;
export const LEGACY_PQC_BACKEND_ALIAS = "noble-fips-algorithms" as const;

export type PqcExecutionBackendId =
  | typeof ACTIVE_PQC_EXECUTION_BACKEND
  | "external-oqs-provider";

export interface ActiveExecutionBackend {
  /** Backend that actually performs ML-KEM / ML-DSA operations today. */
  id: typeof ACTIVE_PQC_EXECUTION_BACKEND;
  /** Historical probe string — algorithm-family naming, not FIPS 140-3. */
  legacyAliases: readonly [typeof LEGACY_PQC_BACKEND_ALIAS];
  providerBundleId: "noble-post-quantum";
  library: "@noble/post-quantum";
  libraryVersion: string | null;
  /** Always false until a validated module is registered with evidence. */
  fips1403ModuleValidated: false;
  /** OQS may be detected on the host without becoming the execution backend. */
  oqsDetectionChangesDispatch: false;
  notes: string[];
}

function nobleLibraryVersion(): string | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pkg = require("@noble/post-quantum/package.json") as {
      version?: string;
    };
    return pkg.version ?? null;
  } catch {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const root = require("../../../package.json") as {
        dependencies?: Record<string, string>;
      };
      return root.dependencies?.["@noble/post-quantum"] ?? null;
    } catch {
      return null;
    }
  }
}

/**
 * Returns the backend that cryptographic dispatch uses *right now*.
 * Intentionally ignores OQS presence — detection ≠ execution.
 */
export function getActivePqcExecutionBackend(): ActiveExecutionBackend {
  return {
    id: ACTIVE_PQC_EXECUTION_BACKEND,
    legacyAliases: [LEGACY_PQC_BACKEND_ALIAS],
    providerBundleId: "noble-post-quantum",
    library: "@noble/post-quantum",
    libraryVersion: nobleLibraryVersion(),
    fips1403ModuleValidated: false,
    oqsDetectionChangesDispatch: false,
    notes: [
      "Active PQC execution backend is @noble/post-quantum (NIST FIPS 203/204 algorithm families).",
      "Legacy probe id 'noble-fips-algorithms' is an alias for this backend — it does not assert FIPS 140-3 module validation.",
      "OpenSSL oqs-provider / liboqs detection is capability-only in v0.1.0 and never switches dispatch.",
    ],
  };
}

/** True only for the live execution id or its documented legacy alias. */
export function isActiveOrLegacyNobleBackendId(id: string): boolean {
  return (
    id === ACTIVE_PQC_EXECUTION_BACKEND || id === LEGACY_PQC_BACKEND_ALIAS
  );
}

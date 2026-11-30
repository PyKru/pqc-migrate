/**
 * External interoperability validation types.
 * Distinguishes detection from execution and preserves honest outcomes.
 */

export type ValidationClassification =
  | "algorithm-correctness"
  | "standards-conformance"
  | "implementation-interoperability"
  | "provider-execution"
  | "protocol-hybrid-interoperability"
  | "reproducibility"
  | "independent-external-verification";

/** Fine-grained provider / cell lifecycle (Principle 3). */
export type ProviderLifecycleStatus =
  | "not_available"
  | "not_detected"
  | "detected"
  | "loaded"
  | "execution_verified"
  | "passed"
  | "failed"
  | "skipped"
  | "unsupported"
  | "partially_verified";

/**
 * Test-result semantics (Workstream 3).
 * verification_false ≠ input_rejected (exception/parse failure).
 */
export type InteropOutcome =
  | "passed"
  | "verification_false"
  | "input_rejected"
  | "unsupported"
  | "not_detected"
  | "requires_external_infrastructure"
  | "execution_error"
  /** @deprecated prefer verification_false / execution_error — retained for older reports */
  | "failed"
  | "skipped"
  | "partially_verified"
  | "blocked_missing_capability";

/** Hybrid evidence kind — do not claim cross-provider from self-provider tests. */
export type HybridEvidenceKind =
  | "self-provider-protocol-validation"
  | "cross-provider-hybrid-interoperability"
  | "hybrid-malformed-input-rejection"
  | "combiner-vector-validation"
  | "not-applicable";

export interface ProviderIdentity {
  id: string;
  label: string;
  library: string;
  libraryVersion: string | null;
  implementationLineage: string;
  independentOfNoble: boolean;
  independenceRationale: string;
  algorithms: string[];
  operations: string[];
  optionalDependency: boolean;
  fips1403ModuleValidated: false;
}

export interface CompatibilityCell {
  sourceProvider: string;
  destinationProvider: string;
  algorithm: string;
  operation: string;
  inputFormat: string;
  outputFormat: string;
  supported: boolean;
  independenceClaim: "independent" | "same-lineage" | "not-applicable";
  notes: string[];
}

export interface InteropTestCaseResult {
  id: string;
  classification: ValidationClassification;
  sourceProvider: string;
  destinationProvider: string;
  algorithm: string;
  parameterSet: string;
  operation: string;
  direction: "forward" | "reverse" | "self" | "negative";
  outcome: InteropOutcome;
  lifecycle: ProviderLifecycleStatus;
  /** Present for hybrid cells — clarifies self vs cross-provider claims. */
  hybridEvidenceKind?: HybridEvidenceKind;
  /**
   * True only when source and destination are independently lineage-distinct
   * cryptographic implementations. Self-provider hybrid tests must be false.
   */
  claimsIndependentHybridInterop?: boolean;
  /**
   * For negative tests: true when the expected rejection / non-verify behavior occurred.
   * Distinct from `outcome`, which names the cryptographic/result semantic.
   */
  negativeAssertionMet?: boolean;
  expected: string;
  actual: string;
  durationMs: number;
  detail: string;
  secretsExported: false;
}

export interface HashConventionDeclaration {
  algorithm: "SHA-256";
  manifestArtifactHashesScope: "raw-file";
  reportContentSha256Scope: "canonical-json-excluding-digests";
  note: string;
}

export interface ExternalInteropRunManifest {
  schemaVersion: "1.1.0";
  runId: string;
  createdAt: string;
  packageVersion: string;
  commitSha: string;
  hashConventions: HashConventionDeclaration;
  platform: {
    os: string;
    arch: string;
    node: string;
    opensslCli: string | null;
  };
  classificationsPreserved: ValidationClassification[];
  providers: ProviderIdentity[];
  opensslOqs: {
    lifecycle: ProviderLifecycleStatus;
    cliVersion: string | null;
    providerName: string | null;
    modulePath: string | null;
    encapSupportedByCli: boolean;
    executedThroughOpenSsl: boolean;
    detail: string;
  };
  results: InteropTestCaseResult[];
  summary: {
    passed: number;
    verificationFalse: number;
    inputRejected: number;
    unsupported: number;
    notDetected: number;
    requiresExternalInfrastructure: number;
    executionError: number;
    skipped: number;
    partiallyVerified: number;
    blockedMissingCapability: number;
    /** @deprecated rollup of verificationFalse+executionError for older readers */
    failed: number;
  };
  /** Raw-file SHA-256 digests of sibling artifact files. */
  artifactHashes: Record<string, string>;
  limitations: string[];
}

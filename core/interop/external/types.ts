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

export type InteropOutcome =
  | "passed"
  | "failed"
  | "skipped"
  | "unsupported"
  | "partially_verified"
  | "requires_external_infrastructure"
  | "blocked_missing_capability";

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
  expected: string;
  actual: string;
  durationMs: number;
  detail: string;
  secretsExported: false;
}

export interface ExternalInteropRunManifest {
  schemaVersion: "1.0.0";
  runId: string;
  createdAt: string;
  packageVersion: string;
  commitSha: string;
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
    failed: number;
    skipped: number;
    unsupported: number;
    partiallyVerified: number;
    requiresExternalInfrastructure: number;
    blockedMissingCapability: number;
  };
  artifactHashes: Record<string, string>;
  limitations: string[];
}

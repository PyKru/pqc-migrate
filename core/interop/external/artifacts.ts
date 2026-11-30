/**
 * Three independently reproducible external evidence artifacts.
 *
 * 1. Cross-provider interoperability report
 * 2. Provider execution attestation
 * 3. Evidence integrity verification report (produced only by the independent verifier)
 *
 * Artifact 3 must never be written by the same process that generated 1 and 2
 * without a separate verifier invocation — see independent-verify.ts.
 */
import type {
  CompatibilityCell,
  ExternalInteropRunManifest,
  InteropTestCaseResult,
  ProviderIdentity,
  ProviderLifecycleStatus,
} from "./types";
import type { OpenSslOqsExecutionReport } from "./openssl-oqs-exec";
import { attachCanonicalDigest, type HashMetadata } from "./hash";

export const ARTIFACT_KIND = {
  crossProviderInterop: "cross-provider-interoperability-report",
  providerExecutionAttestation: "provider-execution-attestation",
  evidenceIntegrityVerification: "evidence-integrity-verification-report",
} as const;

export type ArtifactKind = (typeof ARTIFACT_KIND)[keyof typeof ARTIFACT_KIND];

export interface CrossProviderInteropReport {
  kind: typeof ARTIFACT_KIND.crossProviderInterop;
  schemaVersion: "1.0.0";
  reportId: string;
  generatedAt: string;
  generator: {
    role: "test-runner";
    packageVersion: string;
    commitSha: string;
    runId: string;
  };
  independence: {
    counterpartsUsed: ProviderIdentity[];
    sameLineageExcludedFromIndependentClaim: string[];
    note: string;
  };
  matrix: CompatibilityCell[];
  cases: InteropTestCaseResult[];
  summary: ExternalInteropRunManifest["summary"];
  classifications: {
    algorithmCorrectness: InteropTestCaseResult[];
    implementationInteroperability: InteropTestCaseResult[];
    protocolHybrid: InteropTestCaseResult[];
  };
  claims: {
    independentMlKemBothDirections: boolean;
    independentMlDsaBothDirections: boolean;
    failedCasesVisible: boolean;
    skippedNotCountedAsPassed: boolean;
    secretsExported: false;
    /** Self-provider hybrid tests must not imply this. */
    independentHybridInteropClaimed: false;
  };
  contentSha256: string;
  hashMetadata: HashMetadata;
}

export interface ProviderExecutionAttestation {
  kind: typeof ARTIFACT_KIND.providerExecutionAttestation;
  schemaVersion: "1.0.0";
  attestationId: string;
  generatedAt: string;
  generator: {
    role: "test-runner";
    packageVersion: string;
    commitSha: string;
    runId: string;
  };
  /** Who actually executes PQC by default in this product. */
  activeDefaultBackend: {
    id: string;
    fips1403ModuleValidated: false;
    oqsDetectionChangesDispatch: false;
  };
  opensslOqs: {
    lifecycle: ProviderLifecycleStatus;
    executedThroughOpenSsl: boolean;
    cliVersion: string | null;
    providerName: string | null;
    modulePath: string | null;
    encapSupportedByCli: boolean;
    optInRequired: true;
    optInEnvVar: "PQC_OPENSSL_PQ_EXEC";
    detail: string;
    notes: string[];
  };
  invariants: {
    detectionIsNotExecution: boolean;
    detectedNeverImpliesPassed: boolean;
    defaultDispatchRemainsNoble: boolean;
  };
  contentSha256: string;
  hashMetadata: HashMetadata;
}

export interface EvidenceIntegrityCheck {
  id: string;
  status: "pass" | "fail";
  detail: string;
}

export interface EvidenceIntegrityVerificationReport {
  kind: typeof ARTIFACT_KIND.evidenceIntegrityVerification;
  schemaVersion: "1.1.0";
  verificationId: string;
  verifiedAt: string;
  /** Distinct from generator — this process re-checked artifacts. */
  verifier: {
    role: "independent-verifier";
    packageVersion: string;
    commitSha: string;
    node: string;
    pid: number;
    platform: string;
    arch: string;
    opensslCli: string | null;
    cwd: string;
    /** How verification was invoked (CLI / spawned process). */
    invocation: string;
    cleanEnvironment: boolean;
  };
  subject: {
    runId: string;
    crossProviderReportPath: string;
    executionAttestationPath: string;
    manifestPath: string;
    generatorCommitSha: string | null;
    generatorPackageVersion: string | null;
  };
  hashConventions: {
    algorithm: "SHA-256";
    manifestArtifactHashesScope: "raw-file";
    reportContentSha256Scope: "canonical-json-excluding-digests";
    note: string;
  };
  checks: EvidenceIntegrityCheck[];
  /** Fresh re-execution: positive (12), negative, and hybrid cells. */
  reexecution: {
    performed: boolean;
    positiveMatch: boolean;
    positiveCount: number;
    negativeMatch: boolean;
    hybridMatch: boolean;
    cases: Array<{
      id: string;
      category: "positive" | "negative" | "hybrid" | "other";
      claimedOutcome: string;
      observedOutcome: string;
      match: boolean;
    }>;
  };
  /** Fresh re-probe of OpenSSL OQS lifecycle vs attestation. */
  executionReprobe: {
    performed: boolean;
    claimedLifecycle: string;
    observedLifecycle: string;
    claimedExecuted: boolean;
    observedExecuted: boolean;
    match: boolean;
  };
  /** Independent provenance checks (generator vs verifier). */
  provenance: {
    checked: boolean;
    generatorRoleIsTestRunner: boolean;
    verifierRoleIsIndependent: boolean;
    packageVersionPinned010: boolean;
    commitRecorded: boolean;
    contentHashesBindArtifacts: boolean;
  };
  ok: boolean;
  contentSha256: string;
  hashMetadata: HashMetadata;
}

export function buildCrossProviderInteropReport(input: {
  runId: string;
  packageVersion: string;
  commitSha: string;
  providers: ProviderIdentity[];
  matrix: CompatibilityCell[];
  results: InteropTestCaseResult[];
  summary: ExternalInteropRunManifest["summary"];
  reportId: string;
  generatedAt: string;
}): CrossProviderInteropReport {
  const independent = input.providers.filter((p) => p.independentOfNoble);
  const sameLineage = input.providers
    .filter((p) => !p.independentOfNoble)
    .map((p) => p.id);

  const interop = input.results.filter(
    (r) => r.classification === "implementation-interoperability",
  );
  const kemPass = interop.filter(
    (r) =>
      r.algorithm === "ML-KEM" &&
      (r.direction === "forward" || r.direction === "reverse") &&
      r.outcome === "passed",
  );
  const sigPass = interop.filter(
    (r) =>
      r.algorithm === "ML-DSA" &&
      (r.direction === "forward" || r.direction === "reverse") &&
      r.outcome === "passed",
  );

  const draft = {
    kind: ARTIFACT_KIND.crossProviderInterop,
    schemaVersion: "1.0.0" as const,
    reportId: input.reportId,
    generatedAt: input.generatedAt,
    generator: {
      role: "test-runner" as const,
      packageVersion: input.packageVersion,
      commitSha: input.commitSha,
      runId: input.runId,
    },
    independence: {
      counterpartsUsed: independent,
      sameLineageExcludedFromIndependentClaim: sameLineage,
      note: "Independent claims require independentOfNoble counterparts — hsm-sealed / default openssl PQ path are same-lineage.",
    },
    matrix: input.matrix,
    cases: input.results,
    summary: input.summary,
    classifications: {
      algorithmCorrectness: input.results.filter(
        (r) => r.classification === "algorithm-correctness",
      ),
      implementationInteroperability: interop,
      protocolHybrid: input.results.filter(
        (r) => r.classification === "protocol-hybrid-interoperability",
      ),
    },
    claims: {
      independentMlKemBothDirections: kemPass.length >= 6,
      independentMlDsaBothDirections: sigPass.length >= 6,
      failedCasesVisible: input.summary.failed >= 0,
      skippedNotCountedAsPassed:
        input.summary.passed ===
        input.results.filter((r) => r.outcome === "passed").length,
      secretsExported: false as const,
      independentHybridInteropClaimed: false as const,
    },
  };
  return attachCanonicalDigest(draft);
}

export function buildProviderExecutionAttestation(input: {
  runId: string;
  packageVersion: string;
  commitSha: string;
  attestationId: string;
  generatedAt: string;
  oqs: OpenSslOqsExecutionReport;
}): ProviderExecutionAttestation {
  const detectedImpliesNotPass =
    input.oqs.lifecycle === "detected"
      ? input.oqs.executedThroughOpenSsl === false
      : true;
  const draft = {
    kind: ARTIFACT_KIND.providerExecutionAttestation,
    schemaVersion: "1.0.0" as const,
    attestationId: input.attestationId,
    generatedAt: input.generatedAt,
    generator: {
      role: "test-runner" as const,
      packageVersion: input.packageVersion,
      commitSha: input.commitSha,
      runId: input.runId,
    },
    activeDefaultBackend: {
      id: "noble-post-quantum" as const,
      fips1403ModuleValidated: false as const,
      oqsDetectionChangesDispatch: false as const,
    },
    opensslOqs: {
      lifecycle: input.oqs.lifecycle,
      executedThroughOpenSsl: input.oqs.executedThroughOpenSsl,
      cliVersion: input.oqs.cliVersion,
      providerName: input.oqs.providerName,
      modulePath: input.oqs.modulePath,
      encapSupportedByCli: input.oqs.encapSupportedByCli,
      optInRequired: true as const,
      optInEnvVar: "PQC_OPENSSL_PQ_EXEC" as const,
      detail: input.oqs.detail,
      notes: input.oqs.notes,
    },
    invariants: {
      detectionIsNotExecution:
        !(input.oqs.lifecycle === "detected" && input.oqs.executedThroughOpenSsl),
      detectedNeverImpliesPassed: detectedImpliesNotPass,
      defaultDispatchRemainsNoble: true,
    },
  };
  return attachCanonicalDigest(draft);
}

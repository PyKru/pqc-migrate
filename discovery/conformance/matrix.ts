/**
 * CRI-COLLECT-04 — Machine-readable conformance matrix.
 *
 * Applicability is derived from normative contracts (COLLECT-01/02/03 +
 * discovery collector SPI), never from recorded collector output.
 */

import type {
  ConformanceCheckId,
  MatrixApplicability,
} from "./types";

export const CONFORMANCE_CHECKS: ReadonlyArray<{
  id: ConformanceCheckId;
  title: string;
  summary: string;
}> = [
  {
    id: "C1_determinism",
    title: "Determinism",
    summary:
      "Identical offline fixtures + stable scope yield identical observationIds across two collects.",
  },
  {
    id: "C2_provenance",
    title: "Provenance",
    summary:
      "When Option A overlay is contracted: sharedProvenance present; provenance.sourceKind is shared enum (never collectionSourceKind); provenanceImpliesCertification === false.",
  },
  {
    id: "C3_evidence_integrity",
    title: "Evidence integrity",
    summary:
      "contentFingerprint matches an independently computed digest of fixture bytes/binding inputs.",
  },
  {
    id: "C4_evidence_state",
    title: "Evidence-state discipline",
    summary:
      "observationKind stays within the collector profile; no illegal promotion (e.g. config → DIRECTLY_OBSERVED cert).",
  },
  {
    id: "C5_confidence",
    title: "Confidence",
    summary:
      "confidence/confidenceBand stay within calibrateConfidence bands for the collector; no inflation above band max.",
  },
  {
    id: "C6_secret_safety",
    title: "Secret safety",
    summary:
      "Observations, metadata, failures, logs/exceptions, and serialized reports never embed private-key PEM bodies or custody MAC secrets.",
  },
  {
    id: "C7_resource_safety",
    title: "Resource safety",
    summary:
      "Respects maxFileBytes / maxFiles / maxDepth / no-symlink; oversized-only roots must emit FILE_TOO_LARGE partial/skipped with a stable reason — silent zero-obs fails.",
  },
  {
    id: "C8_idempotency_duplicates",
    title: "Idempotency / duplicates",
    summary:
      "Within a single collect, observationIds are unique; re-collect reproduces the same id set.",
  },
  {
    id: "C9_failure_partial",
    title: "Failure / partial semantics",
    summary:
      "partial/skipped/failed statuses are honest; incomplete must not be reported as complete success without failure rows.",
  },
] as const;

/** Registered collector ids on tip (must match orchestrator REGISTRY). */
export const REGISTERED_COLLECTOR_IDS = [
  "certificates",
  "pkcs12",
  "jwks",
  "tls-endpoint",
  "source-code",
  "dependencies",
  "ssh",
  "kubernetes-tls",
  "tls-config",
  "apache-tls",
  "passive-network",
] as const;

export type RegisteredCollectorId = (typeof REGISTERED_COLLECTOR_IDS)[number];

/**
 * Matrix cell: check × collector applicability.
 * Expected behavior references normative contracts — not golden collector dumps.
 */
export const CONFORMANCE_MATRIX: Record<
  ConformanceCheckId,
  Record<RegisteredCollectorId, MatrixApplicability>
> = {
  C1_determinism: {
    certificates: "universal",
    pkcs12: "universal",
    jwks: "universal",
    // Shape-double is deterministic; C1 is evaluated (COLLECT-04A / R2). Live probe = EXTERNAL R1.
    "tls-endpoint": "collector-specific",
    "source-code": "universal",
    dependencies: "universal",
    ssh: "universal",
    "kubernetes-tls": "universal",
    "tls-config": "universal",
    "apache-tls": "universal",
    "passive-network": "universal",
  },
  C2_provenance: {
    certificates: "universal", // COLLECT-01 Option A
    pkcs12: "universal", // CRI-DISCOVERY-PKCS12-01 Option A
    jwks: "universal", // CRI-DISCOVERY-JWKS-01 Option A
    "tls-endpoint": "unsupported", // overlay not contracted
    "source-code": "unsupported",
    dependencies: "unsupported",
    ssh: "universal", // ENGINEERING-01 / COLLECT-02 family overlay
    "kubernetes-tls": "universal", // COLLECT-02
    "tls-config": "universal", // COLLECT-03
    "apache-tls": "universal", // CRI-DISCOVERY-APACHE-TLS-01
    "passive-network": "unsupported",
  },
  C3_evidence_integrity: {
    certificates: "universal",
    pkcs12: "universal", // container file-bytes fingerprint
    jwks: "universal", // JWKS file-bytes fingerprint
    "tls-endpoint": "collector-specific", // handshake-bound; offline shape only
    "source-code": "collector-specific", // fingerprint of truncated text
    dependencies: "collector-specific", // derived file#name binding
    ssh: "universal",
    "kubernetes-tls": "universal",
    "tls-config": "universal",
    "apache-tls": "universal",
    "passive-network": "collector-specific", // telemetry artifact hash
  },
  C4_evidence_state: {
    certificates: "universal",
    pkcs12: "universal",
    jwks: "universal", // CRI-DISCOVERY-JWKS-01 Option A
    "tls-endpoint": "universal",
    "source-code": "universal",
    dependencies: "universal",
    ssh: "universal",
    "kubernetes-tls": "universal",
    "tls-config": "universal",
    "apache-tls": "universal",
    "passive-network": "universal",
  },
  C5_confidence: {
    certificates: "universal",
    pkcs12: "universal",
    jwks: "universal", // CRI-DISCOVERY-JWKS-01 Option A
    "tls-endpoint": "universal",
    "source-code": "universal",
    dependencies: "universal",
    ssh: "universal",
    "kubernetes-tls": "universal",
    "tls-config": "universal",
    "apache-tls": "universal",
    "passive-network": "universal",
  },
  C6_secret_safety: {
    certificates: "universal",
    pkcs12: "universal",
    jwks: "universal",
    "tls-endpoint": "universal",
    "source-code": "universal",
    dependencies: "universal",
    ssh: "universal",
    "kubernetes-tls": "universal",
    "tls-config": "universal",
    "apache-tls": "universal",
    "passive-network": "universal",
  },
  C7_resource_safety: {
    certificates: "universal",
    pkcs12: "universal",
    jwks: "universal",
    "tls-endpoint": "collector-specific", // timeout/concurrency; no FS budget walk
    "source-code": "universal",
    dependencies: "universal",
    ssh: "universal",
    "kubernetes-tls": "universal",
    "tls-config": "universal",
    "apache-tls": "universal",
    "passive-network": "universal",
  },
  C8_idempotency_duplicates: {
    certificates: "universal",
    pkcs12: "universal",
    jwks: "universal",
    "tls-endpoint": "collector-specific",
    "source-code": "universal",
    dependencies: "universal",
    ssh: "universal",
    "kubernetes-tls": "universal",
    "tls-config": "universal",
    "apache-tls": "universal",
    "passive-network": "universal",
  },
  C9_failure_partial: {
    certificates: "universal",
    pkcs12: "universal",
    jwks: "universal",
    "tls-endpoint": "universal", // NO_TARGETS without network
    "source-code": "universal",
    dependencies: "universal",
    ssh: "universal",
    "kubernetes-tls": "universal",
    "tls-config": "universal",
    "apache-tls": "universal",
    "passive-network": "universal",
  },
};

export function matrixCell(
  checkId: ConformanceCheckId,
  collectorId: string,
): MatrixApplicability | undefined {
  const row = CONFORMANCE_MATRIX[checkId];
  if (!row) return undefined;
  return row[collectorId as RegisteredCollectorId];
}

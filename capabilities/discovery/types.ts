/**
 * CRI-Discovery Model B inventory types — SoT after
 * CRI-TRANSFORM-01-B41 leaf extract (TX-P4-DISC tenth reversible leaf).
 *
 * Extracted from `discovery/types.ts` (compatibility re-export retained at
 * old path). Labels only for dual-inventory Model B — does **not** merge with
 * Model A estate types (ADR 0002). Holds unchanged.
 *
 * CRI-COLLECT-01 Phase 3 adds optional `collectionSourceKind`,
 * `sharedProvenance`, and run `executionState` without a second inventory SoT.
 */

import type { EvidenceProvenance } from "../../shared/domain/evidence";

export const DISCOVERY_SCHEMA_VERSION = "1.0.0" as const;
export const DISCOVERY_PACKAGE_VERSION = "0.1.0" as const;

export type ObservationKind =
  | "DIRECTLY_OBSERVED"
  | "PARSED_FROM_CONFIGURATION"
  | "PARSED_FROM_SOURCE"
  /** Negotiated TLS properties parsed from passive network telemetry (not a live probe). */
  | "PARSED_FROM_TELEMETRY"
  | "INFERRED"
  | "UNKNOWN";

/** Source-detection granularity (ADV-DISC-003). Not every match is usage. */
export type SourceDetectionCategory =
  | "COMMENT_MATCH"
  | "STRING_LITERAL_MATCH"
  | "IMPORT_DETECTED"
  | "API_REFERENCE_DETECTED"
  | "API_CALL_DETECTED"
  | "POTENTIAL_CRYPTO_USAGE"
  | "RUNTIME_USAGE_CONFIRMED"
  | "UNKNOWN";

export type CryptographicRole =
  | "key-establishment"
  | "key-encapsulation"
  | "digital-signature"
  | "certificate-authentication"
  | "bulk-encryption"
  | "hashing"
  | "message-authentication"
  | "key-derivation"
  | "code-signing"
  | "firmware-signing"
  | "ssh-authentication"
  | "tls"
  | "unknown";

export type AssetType =
  | "tls-endpoint"
  | "certificate"
  | "public-key"
  | "ssh-host-key"
  | "ssh-config"
  | "source-reference"
  | "dependency"
  | "configuration"
  | "unknown";

export type AlgorithmFamily =
  | "RSA"
  | "ECC"
  | "FFC"
  | "ML-KEM"
  | "ML-DSA"
  | "SLH-DSA"
  | "AES"
  | "ChaCha20"
  | "SHA2"
  | "SHA3"
  | "HMAC"
  | "OTHER"
  | "UNKNOWN";

export type QuantumClassification =
  | "QUANTUM_VULNERABLE"
  | "QUANTUM_RESISTANT"
  | "QUANTUM_IMPACT_REDUCED_STRENGTH"
  | "NOT_APPLICABLE"
  | "UNKNOWN";

export type CollectionStatus =
  | "ok"
  | "partial"
  | "failed"
  | "skipped"
  | "timeout";

/**
 * Collection profile label for *how* a collector obtained bytes/events.
 * Distinct from shared-domain `EvidenceProvenance.sourceKind`
 * (`automated_harness` | `operator_export` | …) — never write these values
 * into `EvidenceProvenance.sourceKind` (CRI-COLLECT-01 Phase 2 IR L1).
 */
export type CollectionSourceKind =
  | "filesystem_x509"
  | "filesystem_pkcs12"
  | "filesystem_jwks"
  | "filesystem_ssh"
  | "filesystem_k8s_tls"
  | "filesystem_tls_config"
  | "filesystem_apache_tls"
  | "filesystem_source"
  | "filesystem_dependency"
  | "active_tls_endpoint"
  | "passive_network_telemetry"
  | "unknown";

/**
 * Run-level collector execution state (CRI-COLLECT-01 contract).
 * Additive / derived — does not replace per-collector `CollectionStatus`.
 * Standing product `limitations[]` banners alone do not force
 * `COMPLETED_WITH_LIMITATIONS`.
 */
export type CollectorExecutionState =
  | "NOT_STARTED"
  | "RUNNING"
  | "COMPLETED"
  | "COMPLETED_WITH_LIMITATIONS"
  | "FAILED"
  | "CANCELLED";

export interface DiscoveryEvidence {
  collectorId: string;
  collectorVersion: string;
  runId: string;
  observedAt: string;
  scopeId: string;
  method: string;
  observationKind: ObservationKind;
  sourceReference: string;
  contentFingerprint?: string;
  /**
   * Collection profile label (e.g. `filesystem_x509` for certificates).
   * Not `EvidenceProvenance.sourceKind` — see `CollectionSourceKind`.
   */
  collectionSourceKind?: CollectionSourceKind;
  /**
   * Optional shared-domain provenance overlay (CRI-COLLECT-01 Option A).
   * Missing means unbridged — not forged. Never authorizes exposure CONFIRMED
   * by itself; INV-CUST HMAC over verified bytes remains the CONFIRMED gate.
   * Does not imply certification (`provenanceImpliesCertification` → false).
   */
  sharedProvenance?: EvidenceProvenance;
  /**
   * Ordinal evidence-band score in [0, 1] from discovery confidence calibrator (`capabilities/discovery/confidence.ts`).
   * NOT a calibrated probability, risk score, or production-accuracy metric
   * (ADV-DISC-007). Distinct from `EvidenceTrustClass`.
   */
  confidence: number;
  /** Stable band id from the confidence calibrator (when emitted). */
  confidenceBand?: string;
  /** Short basis lines explaining the band (when emitted). */
  confidenceBasis?: string[];
  notes?: string[];
}

export interface CryptographicAsset {
  assetId: string;
  assetType: AssetType;
  /**
   * Primary migration-posture algorithm.
   * For TLS endpoints (active probe or passive telemetry): negotiated
   * key-exchange mechanism when handshake evidence establishes it; otherwise
   * certificate public-key algorithm when that is all that is known; otherwise
   * unknown. Never a substitute for certificate signature.
   * Certificate public key (when both KEX and cert are known) lives in
   * `certificatePublicKeyAlgorithm` — never overwrites negotiated KEX here.
   * @deprecated Ambiguous for TLS when both KEX and cert PK exist — prefer
   * `negotiatedKeyExchange` and `certificatePublicKeyAlgorithm`.
   */
  algorithm?: string;
  algorithmFamily?: AlgorithmFamily;
  /** Certificate signature algorithm (independent of subject public key). */
  signatureAlgorithm?: string;
  /**
   * Negotiated TLS key-exchange mechanism when established by handshake evidence.
   * Independent of certificate public-key algorithm.
   */
  negotiatedKeyExchange?: string;
  /** Server-selected key-exchange group when telemetry establishes selection. */
  selectedKeyExchangeGroup?: string;
  /**
   * ClientHello-advertised key-exchange groups (capabilities only).
   * Never treated as selected or negotiated.
   */
  offeredKeyExchangeGroups?: string[];
  /**
   * Certificate subject public-key algorithm (authentication credential).
   * Independent of negotiated key exchange.
   */
  certificatePublicKeyAlgorithm?: string;
  /**
   * Handshake signature scheme when established (TLS CertificateVerify / sigalg).
   * Independent of certificate signature algorithm.
   */
  negotiatedSignatureScheme?: string;
  /** Handshake completeness when known (established | incomplete | failed | unknown). */
  handshakeCompleteness?: string;
  parameterSet?: string;
  keySize?: number;
  protocol?: string;
  protocolVersion?: string;
  /** Negotiated TLS cipher when observed (TLS collector). */
  negotiatedCipher?: string;
  roles: CryptographicRole[];
  subject?: string;
  issuer?: string;
  serialNumber?: string;
  validFrom?: string;
  validTo?: string;
  fingerprintSha256?: string;
  publicKeyFingerprint?: string;
  san?: string[];
  endpoint?: string;
  sourceLocation?: string;
  environment?: string;
  owner?: string;
  discoverySources: string[];
  firstObservedAt: string;
  lastObservedAt: string;
  evidence: DiscoveryEvidence[];
  /** Distinct observation ids merged into this asset (P1). */
  observationIds: string[];
  observationKind: ObservationKind;
  detectionCategory?: SourceDetectionCategory;
  quantumClassification: QuantumClassification;
  migrationPriority: number; // 0..100
  classificationReasons: string[];
  relatedAssetIds: string[];
  /** Conflicting scalar observations preserved instead of silent overwrite. */
  conflicts?: string[];
  metadata?: Record<string, string>;
}

export interface CollectorFailure {
  collectorId: string;
  status: CollectionStatus;
  code: string;
  message: string;
  retriable: boolean;
}

export interface DiscoveryObservation {
  /** Stable observation identity for this finding (collector+source+method+content). */
  observationId: string;
  provisionalId: string;
  asset: Omit<
    CryptographicAsset,
    | "assetId"
    | "firstObservedAt"
    | "lastObservedAt"
    | "relatedAssetIds"
    | "observationIds"
  > & {
    assetId?: string;
    observationIds?: string[];
    relatedAssetIds?: string[];
  };
}

export interface DiscoveryRunResult {
  kind: "pqc-migrate-discovery-inventory";
  schemaVersion: typeof DISCOVERY_SCHEMA_VERSION;
  packageVersion: typeof DISCOVERY_PACKAGE_VERSION;
  runId: string;
  startedAt: string;
  finishedAt: string;
  scope: DiscoveryScope;
  assets: CryptographicAsset[];
  failures: CollectorFailure[];
  /**
   * Derived run completeness (CRI-COLLECT-01). Optional for backward
   * readability of older inventories.
   */
  executionState?: CollectorExecutionState;
  summary: {
    totalAssets: number;
    byType: Record<string, number>;
    quantumVulnerable: number;
    quantumResistant: number;
    inferredOnly: number;
    collectorFailures: number;
  };
  limitations: string[];
  /**
   * INV-CUST: optional custody receipts for artifact-bound inventory digests.
   * Minted at ingest from verified bytes; required by exposure integrity for CONFIRMED.
   */
  inventoryCustodyReceipts?: Array<{
    kind: "pqc-migrate-inventory-custody-receipt";
    v: 1;
    sourcePath: string;
    contentSha256: string;
    byteLength: number;
    mintedAt: string;
    mac: string;
  }>;
}

export interface DiscoveryScope {
  scopeId: string;
  /** Explicit filesystem roots (resolved). */
  filesystemRoots: string[];
  /**
   * Explicit local directories of passive network telemetry (Zeek/Suricata/NetFlow/normalized).
   * Ingestion is local-only — no outbound network connections.
   */
  passiveTelemetryRoots: string[];
  /** Explicit TLS targets host:port (allowlisted). */
  tlsEndpoints: Array<{ host: string; port: number; authorize: true }>;
  maxFileBytes: number;
  maxFiles: number;
  maxDepth: number;
  concurrency: number;
  timeoutMs: number;
  followSymlinks: false;
  includeCollectors: string[];
  /** Max passive telemetry records per run (resource bound). */
  maxPassiveRecords: number;
}

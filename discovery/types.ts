/**
 * Normalized cryptographic discovery model (v1).
 * Facts vs inference are explicit; fields are optional when unobserved.
 */

export const DISCOVERY_SCHEMA_VERSION = "1.0.0" as const;
export const DISCOVERY_PACKAGE_VERSION = "0.1.0" as const;

export type ObservationKind =
  | "DIRECTLY_OBSERVED"
  | "PARSED_FROM_CONFIGURATION"
  | "PARSED_FROM_SOURCE"
  | "INFERRED"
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
  confidence: number; // 0..1
  notes?: string[];
}

export interface CryptographicAsset {
  assetId: string;
  assetType: AssetType;
  algorithm?: string;
  algorithmFamily?: AlgorithmFamily;
  parameterSet?: string;
  keySize?: number;
  protocol?: string;
  protocolVersion?: string;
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
  observationKind: ObservationKind;
  quantumClassification: QuantumClassification;
  migrationPriority: number; // 0..100
  classificationReasons: string[];
  relatedAssetIds: string[];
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
  provisionalId: string;
  asset: Omit<
    CryptographicAsset,
    "assetId" | "firstObservedAt" | "lastObservedAt" | "relatedAssetIds"
  > & { assetId?: string };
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
  summary: {
    totalAssets: number;
    byType: Record<string, number>;
    quantumVulnerable: number;
    quantumResistant: number;
    inferredOnly: number;
    collectorFailures: number;
  };
  limitations: string[];
}

export interface DiscoveryScope {
  scopeId: string;
  /** Explicit filesystem roots (resolved). */
  filesystemRoots: string[];
  /** Explicit TLS targets host:port (allowlisted). */
  tlsEndpoints: Array<{ host: string; port: number; authorize: true }>;
  maxFileBytes: number;
  maxFiles: number;
  maxDepth: number;
  concurrency: number;
  timeoutMs: number;
  followSymlinks: false;
  includeCollectors: string[];
}

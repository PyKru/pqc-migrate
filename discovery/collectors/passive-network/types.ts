/**
 * Provider-neutral passive TLS / network telemetry model.
 * Cryptographic fields are only populated when telemetry supplies them.
 */

export const PASSIVE_PARSER_VERSION = "passive-parser-1.0.0" as const;
export const PASSIVE_NORMALIZER_VERSION = "passive-norm-1.0.0" as const;

export type PassiveProvider = "zeek" | "suricata" | "netflow" | "normalized" | "unknown";

export type HandshakeStatus =
  | "established"
  | "incomplete"
  | "failed"
  | "unknown";

export type TlsFieldProvenance =
  | "negotiated"
  | "advertised"
  | "client-hello"
  | "server-hello"
  | "certificate-metadata"
  | "correlated"
  | "unknown";

export interface PassiveSourceRef {
  provider: PassiveProvider;
  sensorId?: string;
  sensorVersion?: string;
  sourceRecordId?: string;
  sourcePath: string;
  /** SHA-256 of the full source artifact bytes at ingestion (hex). */
  sourceArtifactHash: string;
  /** Byte length of the source artifact at ingestion. */
  sourceArtifactByteLength?: number;
  originalTimestamp?: string;
  ingestedAt: string;
  parserVersion: string;
  normalizerVersion: string;
}

/**
 * Explicit outcomes for post-ingest artifact integrity verification (PASS-ADV-15).
 * Semantic correctness of TLS fields is independent of these statuses.
 */
export type ArtifactIntegrityStatus =
  | "INTACT"
  | "MISSING"
  | "MODIFIED"
  | "TRUNCATED"
  | "SUBSTITUTED"
  | "UNREADABLE"
  | "SYMLINK_REFUSED"
  | "HASH_MISSING"
  | "PATH_MISSING";

export interface PassiveArtifactDigest {
  sourcePath: string;
  sha256: string;
  byteLength: number;
  ingestedAt: string;
  provider: PassiveProvider;
  /** Distinct source record ids observed from this artifact during ingest. */
  recordIds: string[];
}

export interface PassiveArtifactManifest {
  kind: "pqc-migrate-passive-artifact-manifest";
  schemaVersion: "1.0.0";
  createdAt: string;
  digests: PassiveArtifactDigest[];
}

export interface ArtifactIntegrityCheck {
  sourcePath: string;
  expectedSha256?: string;
  expectedByteLength?: number;
  currentSha256?: string;
  currentByteLength?: number;
  status: ArtifactIntegrityStatus;
  checkedAt: string;
  detail: string;
  recordIds?: string[];
}

export interface ArtifactIntegrityReport {
  kind: "pqc-migrate-passive-artifact-integrity";
  schemaVersion: "1.0.0";
  checkedAt: string;
  checks: ArtifactIntegrityCheck[];
  summary: {
    intact: number;
    missing: number;
    modified: number;
    truncated: number;
    substituted: number;
    unreadable: number;
    other: number;
    total: number;
  };
  /** True only when every check is INTACT. */
  allIntact: boolean;
}

export interface PassiveConnection {
  sourceAddress?: string;
  sourcePort?: number;
  destinationAddress?: string;
  destinationPort?: number;
  transport?: string;
  /** server | client | unknown — relative to TLS role when known */
  observedRole?: "server" | "client" | "unknown";
  connectionId?: string;
  direction?: string;
}

export interface PassiveTlsFields {
  negotiatedVersion?: string;
  negotiatedCipherSuite?: string;
  serverName?: string;
  alpn?: string[];
  /** Selected / negotiated key-exchange group when telemetry establishes it. */
  selectedKeyExchangeGroup?: string;
  /** Advertised/supported groups only — never treated as selected. */
  advertisedKeyExchangeGroups?: string[];
  /** Certificate subject public-key algorithm when present. */
  certificatePublicKeyAlgorithm?: string;
  /** Certificate signature algorithm when present (independent of subject key). */
  certificateSignatureAlgorithm?: string;
  /** Selected signature scheme when telemetry establishes it (not preferences). */
  selectedSignatureScheme?: string;
  clientSignaturePreferences?: string[];
  handshakeStatus: HandshakeStatus;
  ja3?: string;
  ja4?: string;
  fieldProvenance: Partial<Record<string, TlsFieldProvenance>>;
}

export interface PassiveCertificateRef {
  fingerprintSha256?: string;
  subject?: string;
  issuer?: string;
  serial?: string;
}

/**
 * Normalized passive event. Cryptographic observations require tls metadata.
 * Ordinary flow records set `cryptographicEvidence: false`.
 */
export interface NormalizedPassiveEvent {
  eventId: string;
  provider: PassiveProvider;
  eventType: "tls-handshake" | "flow" | "certificate" | "other";
  /** True only when source telemetry includes actual TLS/crypto metadata. */
  cryptographicEvidence: boolean;
  observedAt?: string;
  source: PassiveSourceRef;
  connection: PassiveConnection;
  tls?: PassiveTlsFields;
  certificates?: PassiveCertificateRef[];
  limitations: string[];
  rawExcerpt?: Record<string, string>;
}

export interface PassiveIngestResult {
  events: NormalizedPassiveEvent[];
  failures: Array<{ code: string; message: string; path?: string }>;
  stats: {
    filesRead: number;
    recordsSeen: number;
    tlsEvents: number;
    flowOnlyEvents: number;
    skippedNonCrypto: number;
  };
  /** Optional digest manifest produced after merge (set by ingest helper). */
  artifactManifest?: PassiveArtifactManifest;
}

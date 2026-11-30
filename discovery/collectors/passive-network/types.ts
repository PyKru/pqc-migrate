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
  sourceArtifactHash: string;
  originalTimestamp?: string;
  ingestedAt: string;
  parserVersion: string;
  normalizerVersion: string;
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
}

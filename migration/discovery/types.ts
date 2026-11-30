export type CryptoPurpose =
  | "key-transport"
  | "data-encryption"
  | "digital-signature"
  | "certificate-auth"
  | "tls"
  | "ssh"
  | "code-signing"
  | "api-authentication"
  | "database-encryption"
  | "backup-encryption"
  | "ca-infrastructure"
  | "unknown";

export type AssetType =
  | "certificate"
  | "key-material"
  | "tls-config"
  | "ssh-config"
  | "library"
  | "application"
  | "database"
  | "backup"
  | "cloud-kms"
  | "hsm"
  | "api-gateway"
  | "ca"
  | "code-signing"
  | "config"
  | "unknown";

/** Confidence / verification status for inventory rows (skill §9). */
export type ConfidenceLevel = "confirmed" | "inferred" | "unverified" | "unsupported";
export type AssessmentStatus = "pending" | "assessed" | "deferred" | "not-applicable";

export interface DiscoveredDependency {
  id: string;
  sourcePath: string;
  assetType: AssetType;
  algorithm: string;
  keySize?: number;
  /** RSA public exponent when parsed from SPKI/cert (e.g. 65537). */
  publicExponent?: number;
  /** Observed key encoding when known. */
  keyFormat?: "spki-pem" | "pkcs1-pem" | "x509-pem" | "x509-der" | "jwk" | "textual" | "unknown";
  parameterSet?: string;
  purpose: CryptoPurpose;
  system: string;
  location: string;
  provider?: string;
  certificateExpiration?: string;
  keyOwnership?: string;
  dataSensitivity: "low" | "medium" | "high" | "critical";
  dependencies: string[];
  migrationPriority: number;
  compatibilityNotes: string;
  integrationRisks: string[];
  assessedAt: string;
  /** @deprecated prefer confidence; retained for CONTRACTS compatibility */
  inferred: boolean;
  confidence: ConfidenceLevel;
  evidenceReference: string;
  assessmentStatus: AssessmentStatus;
  readOnly: true;
}

export interface DiscoveryReport {
  scannedAt: string;
  rootPath: string;
  readOnly: true;
  dependencies: DiscoveredDependency[];
  summary: {
    total: number;
    rsaCount: number;
    eccCount: number;
    tlsHints: number;
    highPriority: number;
    codeSigning: number;
    apiAuth: number;
    database: number;
    caInfrastructure: number;
  };
}

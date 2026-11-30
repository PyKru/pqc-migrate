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

export interface DiscoveredDependency {
  id: string;
  sourcePath: string;
  assetType: AssetType;
  algorithm: string;
  keySize?: number;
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
  inferred: boolean;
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

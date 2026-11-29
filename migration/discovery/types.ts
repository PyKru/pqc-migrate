export type CryptoPurpose =
  | "key-transport"
  | "data-encryption"
  | "digital-signature"
  | "certificate-auth"
  | "tls"
  | "ssh"
  | "code-signing"
  | "unknown";

export interface DiscoveredDependency {
  id: string;
  sourcePath: string;
  algorithm: string;
  keySize?: number;
  purpose: CryptoPurpose;
  system: string;
  certificateExpiration?: string;
  keyOwnership?: string;
  dataSensitivity: "low" | "medium" | "high" | "critical";
  migrationPriority: number;
  compatibilityNotes: string;
  integrationRisks: string[];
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
  };
}

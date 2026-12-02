/**
 * CycloneDX 1.6 CBOM subset used by PQC Migrate interop.
 * Spec: https://cyclonedx.org/docs/1.6/json/
 * Only standard fields are used for crypto assets; pqcmigrate:* properties
 * carry confidence / evidence / provenance when no standard field exists.
 */

export const CBOM_SPEC_VERSION = "1.6" as const;
export const CBOM_BOM_FORMAT = "CycloneDX" as const;
export const PQCMIGRATE_PROP_PREFIX = "pqcmigrate:" as const;

export type CbomCryptoAssetType =
  | "algorithm"
  | "certificate"
  | "protocol"
  | "related-crypto-material"
  | "unknown";

export interface CbomProperty {
  name: string;
  value: string;
}

export interface CbomAlgorithmProperties {
  /** CycloneDX 1.6 algorithmProperties.primitive enum (see schema-map). */
  primitive?: string;
  parameterSetIdentifier?: string;
  executionEnvironment?: string;
  /** CycloneDX 1.6 cryptoFunctions enum values only. */
  cryptoFunctions?: string[];
}

export interface CbomCertificateProperties {
  subjectName?: string;
  issuerName?: string;
  notValidBefore?: string;
  notValidAfter?: string;
  signatureAlgorithmRef?: string;
}

export interface CbomProtocolProperties {
  type?: string;
  version?: string;
}

export interface CbomCryptoProperties {
  assetType: CbomCryptoAssetType;
  algorithmProperties?: CbomAlgorithmProperties;
  certificateProperties?: CbomCertificateProperties;
  protocolProperties?: CbomProtocolProperties;
  /** OID or similar when known; optional per CycloneDX. */
  oid?: string;
}

export interface CbomComponent {
  type: "cryptographic-asset" | string;
  "bom-ref": string;
  name: string;
  version?: string;
  description?: string;
  cryptoProperties?: CbomCryptoProperties;
  properties?: CbomProperty[];
  externalReferences?: Array<{
    type: string;
    url: string;
    comment?: string;
  }>;
}

export interface CbomDependency {
  ref: string;
  dependsOn?: string[];
}

export interface CbomDocument {
  $schema?: string;
  bomFormat: typeof CBOM_BOM_FORMAT;
  specVersion: typeof CBOM_SPEC_VERSION | string;
  serialNumber: string;
  version: number;
  metadata: {
    timestamp: string;
    tools?: {
      components?: Array<{
        type: string;
        name: string;
        version?: string;
      }>;
    };
    component?: {
      type: string;
      name: string;
      version?: string;
    };
    properties?: CbomProperty[];
  };
  components: CbomComponent[];
  dependencies?: CbomDependency[];
}

export interface CbomValidationIssue {
  path: string;
  severity: "error" | "warning";
  message: string;
}

export interface CbomValidationResult {
  ok: boolean;
  specVersion: string | null;
  issues: CbomValidationIssue[];
}

export interface CbomUnmappedField {
  source: string;
  field: string;
  reason: string;
}

export interface CbomExportResult {
  document: CbomDocument;
  unmapped: CbomUnmappedField[];
  componentCount: number;
}

export interface CbomIngestedAsset {
  id: string;
  bomRef: string;
  name: string;
  assetType: CbomCryptoAssetType;
  algorithm?: string;
  keySize?: number;
  parameterSet?: string;
  sourcePath?: string;
  confidence: string;
  assessmentStatus: string;
  evidenceReference: string;
  provenance: {
    tool: string;
    toolVersion?: string;
    importedAt: string;
    serialNumber?: string;
  };
  properties: CbomProperty[];
  rawComponentType: string;
}

export interface CbomIngestResult {
  ok: boolean;
  validation: CbomValidationResult;
  assets: CbomIngestedAsset[];
  unsupportedComponents: Array<{
    bomRef: string;
    type: string;
    name: string;
    reason: string;
  }>;
  duplicatesSkipped: string[];
  warnings: string[];
}

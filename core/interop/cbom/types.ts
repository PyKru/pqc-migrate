/**
 * CycloneDX CBOM subset used by PQC Migrate interop.
 * Domain fields are version-agnostic; wire `specVersion` is `1.6` or `1.7`
 * (schema patch pin 1.7.2 for authoritative 1.7 validation).
 *
 * Specs: https://cyclonedx.org/docs/1.6/json/ · https://cyclonedx.org/docs/1.7/json/
 * Only standard fields are used for crypto assets; pqcmigrate:* properties
 * carry confidence / evidence / provenance when no standard field exists.
 */

export const CBOM_SPEC_VERSION_1_6 = "1.6" as const;
export const CBOM_SPEC_VERSION_1_7 = "1.7" as const;
/** @deprecated Prefer CBOM_SPEC_VERSION_1_6 / DEFAULT_CBOM_SPEC_VERSION */
export const CBOM_SPEC_VERSION = CBOM_SPEC_VERSION_1_7;
export const DEFAULT_CBOM_SPEC_VERSION = CBOM_SPEC_VERSION_1_7;
export const CBOM_SCHEMA_PIN_1_7 = "1.7.2" as const;

export type CbomSpecVersion =
  | typeof CBOM_SPEC_VERSION_1_6
  | typeof CBOM_SPEC_VERSION_1_7;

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

/** CycloneDX hash (alg + content) — used on externalReferences (CBOM-EX-045). */
export interface CbomHash {
  alg: string;
  content: string;
}

/**
 * CycloneDX license choice subset (CBOM-EX-046/048) — SPDX id and/or named
 * license and/or SPDX expression. Never invent when absent.
 */
export interface CbomLicenseChoice {
  /** SPDX license id when known — never invent. */
  id?: string;
  /** Named license when SPDX id absent — never invent. */
  name?: string;
  /** SPDX license expression (CBOM-EX-048) — never invent. */
  expression?: string;
}

/**
 * CycloneDX organizationalEntity subset for supplier (CBOM-EX-047).
 * Name + optional url only — never invent when absent.
 */
export interface CbomOrganizationalEntity {
  name?: string;
  url?: string;
}

/**
 * CycloneDX SWID tag subset (TRANSFORM-05 WP-CBOM-CPE).
 * Required tagId + name; optional version. Never invent when absent.
 */
export interface CbomSwidTag {
  tagId: string;
  name: string;
  version?: string;
}

export interface CbomRelatedCryptographicAsset {
  /** Relationship / role type (string per CycloneDX 1.7; not a closed enum). */
  type?: string;
  /** bom-ref of the related cryptographic-asset component. */
  ref?: string;
}

export interface CbomAlgorithmProperties {
  /** CycloneDX algorithmProperties.primitive enum (see schema-map). */
  primitive?: string;
  /** CycloneDX 1.7 cryptography-defs algorithmFamiliesEnum. */
  algorithmFamily?: string;
  parameterSetIdentifier?: string;
  /** @deprecated CycloneDX 1.7 — use ellipticCurve */
  curve?: string;
  /** CycloneDX 1.7 cryptography-defs ellipticCurvesEnum. */
  ellipticCurve?: string;
  executionEnvironment?: string;
  implementationPlatform?: string;
  /** CycloneDX cryptoFunctions enum values only. */
  cryptoFunctions?: string[];
  classicalSecurityLevel?: number;
  nistQuantumSecurityLevel?: number;
}

export interface CbomCertificateLifecycleState {
  state?: string;
  name?: string;
  description?: string;
  reason?: string;
}

export interface CbomCertificateProperties {
  serialNumber?: string;
  subjectName?: string;
  issuerName?: string;
  notValidBefore?: string;
  notValidAfter?: string;
  /** @deprecated CycloneDX 1.7 — use relatedCryptographicAssets */
  signatureAlgorithmRef?: string;
  /** @deprecated CycloneDX 1.7 — use relatedCryptographicAssets */
  subjectPublicKeyRef?: string;
  certificateFormat?: string;
  /** @deprecated CycloneDX 1.7 — use certificateFileExtension */
  certificateExtension?: string;
  certificateFileExtension?: string;
  certificateState?: CbomCertificateLifecycleState[];
  relatedCryptographicAssets?: CbomRelatedCryptographicAsset[];
}

export interface CbomCipherSuite {
  name?: string;
  algorithms?: string[];
  identifiers?: string[];
}

export interface CbomProtocolProperties {
  type?: string;
  version?: string;
  cipherSuites?: CbomCipherSuite[];
  /** @deprecated CycloneDX 1.7 — use relatedCryptographicAssets */
  cryptoRefArray?: string[];
  relatedCryptographicAssets?: CbomRelatedCryptographicAsset[];
}

export interface CbomRelatedCryptoMaterialProperties {
  type?: string;
  id?: string;
  state?: string;
  /** @deprecated CycloneDX 1.7 — use relatedCryptographicAssets */
  algorithmRef?: string;
  relatedCryptographicAssets?: CbomRelatedCryptographicAsset[];
}

export interface CbomCryptoProperties {
  assetType: CbomCryptoAssetType;
  algorithmProperties?: CbomAlgorithmProperties;
  certificateProperties?: CbomCertificateProperties;
  protocolProperties?: CbomProtocolProperties;
  relatedCryptoMaterialProperties?: CbomRelatedCryptoMaterialProperties;
  /** OID or similar when known; optional per CycloneDX. */
  oid?: string;
}

export interface CbomComponent {
  type: "cryptographic-asset" | string;
  "bom-ref": string;
  name: string;
  version?: string;
  description?: string;
  /** CycloneDX group — optional; never invent when absent (CBOM-EX-046). */
  group?: string;
  /** Package URL — optional; never invent when absent (CBOM-EX-046). */
  purl?: string;
  /**
   * License choices (SPDX id and/or name and/or expression) — optional
   * (CBOM-EX-046/048). Prefer omit over empty array. Never invent when absent.
   */
  licenses?: CbomLicenseChoice[];
  /**
   * CycloneDX supplier organizationalEntity subset — optional (CBOM-EX-047).
   * Never invent when absent.
   */
  supplier?: CbomOrganizationalEntity;
  /**
   * Well-formed CPE name (2.2/2.3) — optional subset (TRANSFORM-05 WP-CBOM-CPE).
   * Never invent from algorithm names.
   */
  cpe?: string;
  /**
   * ISO-IEC 19770-2 SWID tag subset (tagId + name + optional version) —
   * optional (TRANSFORM-05 WP-CBOM-CPE). Never invent when absent.
   */
  swid?: CbomSwidTag;
  cryptoProperties?: CbomCryptoProperties;
  properties?: CbomProperty[];
  externalReferences?: Array<{
    type: string;
    url: string;
    comment?: string;
    /** CBOM-EX-045 — optional hashes on references; never invent when absent. */
    hashes?: CbomHash[];
    /** CBOM-EX-045 — optional properties on references; never invent when absent. */
    properties?: CbomProperty[];
  }>;
}

export interface CbomDependency {
  ref: string;
  dependsOn?: string[];
}

export interface CbomDocument {
  $schema?: string;
  bomFormat: typeof CBOM_BOM_FORMAT;
  specVersion: CbomSpecVersion | string;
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

/**
 * Parsed COLLECT-05 evidence slot (interop DTO only — not Model B DiscoveryEvidence).
 * Confidence remains per-slot; never max-collapsed into asset-level trust.
 */
export interface CbomEvidenceSlot {
  index: number;
  collectorId?: string;
  collectorVersion?: string;
  observationKind?: string;
  method?: string;
  sourceReference?: string;
  confidence?: string;
  bridged?: boolean;
  confidenceBand?: string;
  collectionSourceKind?: string;
  contentFingerprint?: string;
  observationId?: string;
  sharedProvenanceId?: string;
  sharedProvenanceSourceKind?: string;
  sharedEvidenceTrustClass?: string;
  sharedEvidenceDigestSha256?: string;
}

/**
 * Wire→DTO ingest row. Not a round-trip of Model B CryptographicAsset (ADR 0002).
 * Relationship / evidence fields are optional enrichments parsed from the CBOM
 * document — never invented when absent.
 */
export interface CbomIngestedAsset {
  id: string;
  bomRef: string;
  name: string;
  assetType: CbomCryptoAssetType;
  algorithm?: string;
  keySize?: number;
  parameterSet?: string;
  algorithmFamily?: string;
  ellipticCurve?: string;
  sourcePath?: string;
  confidence: string;
  assessmentStatus: string;
  evidenceReference: string;
  provenance: {
    tool: string;
    toolVersion?: string;
    importedAt: string;
    serialNumber?: string;
    specVersion?: string;
  };
  properties: CbomProperty[];
  rawComponentType: string;
  /** From document.dependencies[].dependsOn for this bom-ref (sorted). */
  dependsOnBomRefs?: string[];
  /** From pqcmigrate:relatedAssetIds (sorted discovery asset ids). */
  relatedDiscoveryAssetIds?: string[];
  /** Parsed pqcmigrate:evidence.{i}.* slots (COLLECT-05). */
  evidenceSlots?: CbomEvidenceSlot[];
  /** From pqcmigrate:confidencePolicy when present (e.g. per-evidence-only). */
  confidencePolicy?: string;
  /** Discovery assetId parsed from bom-ref `pqcmigrate:discovery:{assetId}`. */
  discoveryAssetId?: string;
  /** From pqcmigrate:observationKind when present. */
  observationKind?: string;
  /** From pqcmigrate:observationIds (comma-separated, stable). */
  observationIds?: string[];
  /** From pqcmigrate:fingerprintSha256 when emitted (never invented). */
  fingerprintSha256?: string;
  /**
   * From protocolProperties.cipherSuites[].name when present (CBOM-EX-006).
   * Never invented — only populated when wire has suites.
   */
  cipherSuiteNames?: string[];
  /**
   * From pqcmigrate:quantumClassification when present (CBOM-EX-018).
   * Never invented — not a Model B reconstruct.
   */
  quantumClassification?: string;
  /**
   * From pqcmigrate:migrationPriority when present and numeric (CBOM-EX-018).
   * Never invented.
   */
  migrationPriority?: number;
  /**
   * From pqcmigrate:roles (comma-separated) when present (CBOM-EX-018).
   * Never invented.
   */
  roles?: string[];
  /**
   * From algorithmProperties.executionEnvironment when present (CBOM-EX-020).
   * Never invented.
   */
  executionEnvironment?: string;
  /**
   * From algorithmProperties.implementationPlatform when present (CBOM-EX-020).
   * Never invented.
   */
  implementationPlatform?: string;
  /**
   * From algorithmProperties.cryptoFunctions when present (CBOM-EX-020).
   * Never invented.
   */
  cryptoFunctions?: string[];
  /**
   * From algorithmProperties.classicalSecurityLevel when present (CBOM-EX-020).
   * Never invented.
   */
  classicalSecurityLevel?: number;
  /**
   * From algorithmProperties.nistQuantumSecurityLevel when present (CBOM-EX-020).
   * Never invented.
   */
  nistQuantumSecurityLevel?: number;
  /**
   * From pqcmigrate:detectionCategory when present (CBOM-EX-029).
   * Never invented — not a Model B reconstruct.
   */
  detectionCategory?: string;
  /**
   * From pqcmigrate:negotiatedKeyExchange when present (CBOM-EX-029).
   * Never invented.
   */
  negotiatedKeyExchange?: string;
  /**
   * From pqcmigrate:selectedKeyExchangeGroup when present (CBOM-EX-029).
   * Never invented.
   */
  selectedKeyExchangeGroup?: string;
  /**
   * From certificateProperties.subjectName when present (CBOM-EX-031).
   * Never invented — not a Model B reconstruct.
   */
  subjectName?: string;
  /**
   * From certificateProperties.issuerName when present (CBOM-EX-031).
   * Never invented.
   */
  issuerName?: string;
  /**
   * From certificateProperties.notValidBefore when present (CBOM-EX-031).
   * Never invented.
   */
  notValidBefore?: string;
  /**
   * From certificateProperties.notValidAfter when present (CBOM-EX-031).
   * Never invented.
   */
  notValidAfter?: string;
  /**
   * From certificateProperties.certificateFormat when present (CBOM-EX-031).
   * Never invented.
   */
  certificateFormat?: string;
  /**
   * From certificateProperties.certificateFileExtension when present
   * (CBOM-EX-044); falls back to deprecated certificateExtension.
   * Never invented — complements XML locks (EX-022).
   */
  certificateFileExtension?: string;
  /**
   * From certificateProperties.serialNumber when present (CBOM-EX-031).
   * Certificate serial (distinct from BOM serialNumber on provenance).
   * Never invented.
   */
  certificateSerialNumber?: string;
  /**
   * From pqcmigrate:offeredKeyExchangeGroups when present (CBOM-EX-032).
   * Never invented.
   */
  offeredKeyExchangeGroups?: string[];
  /**
   * From pqcmigrate:negotiatedSignatureScheme when present (CBOM-EX-032).
   * Never invented.
   */
  negotiatedSignatureScheme?: string;
  /**
   * From pqcmigrate:handshakeCompleteness when present (CBOM-EX-032).
   * Never invented.
   */
  handshakeCompleteness?: string;
  /**
   * From pqcmigrate:certificatePublicKeyAlgorithm (prefer) or
   * pqcmigrate:publicKeyAlgorithm when present (CBOM-EX-032). Never invented.
   */
  certificatePublicKeyAlgorithm?: string;
  /**
   * From pqcmigrate:discoverySources when present (CBOM-EX-032).
   * Never invented.
   */
  discoverySources?: string[];
  /**
   * From pqcmigrate:algorithmMeaning when present (CBOM-EX-035).
   * Never invented.
   */
  algorithmMeaning?: string;
  /**
   * From pqcmigrate:conflicts when present (CBOM-EX-035). Pipe-joined on wire.
   * Never invented.
   */
  conflicts?: string[];
  /**
   * From pqcmigrate:certificateSignatureAlgorithm when present (CBOM-EX-035).
   * Never invented.
   */
  certificateSignatureAlgorithm?: string;
  /**
   * From pqcmigrate:negotiatedCipher when present (CBOM-EX-035).
   * Distinct from protocol cipherSuites / cipherSuiteNames. Never invented.
   */
  negotiatedCipher?: string;
  /**
   * From component.description when present (CBOM-EX-039).
   * Discovery bridge emits classificationReasons joined; never invented.
   */
  description?: string;
  /**
   * From component.group when present (CBOM-EX-050). Never invented.
   */
  group?: string;
  /**
   * From component.purl when present (CBOM-EX-050). Never invented.
   */
  purl?: string;
  /**
   * From component.licenses when present (CBOM-EX-050). Never invented.
   */
  licenses?: CbomLicenseChoice[];
  /**
   * From component.supplier when present (CBOM-EX-047). Never invented.
   */
  supplier?: CbomOrganizationalEntity;
  /**
   * From externalReferences[0].hashes when present (CBOM-EX-049). Never invented.
   */
  externalReferenceHashes?: CbomHash[];
  /**
   * From externalReferences[0].properties when present (CBOM-EX-049). Never invented.
   */
  externalReferenceProperties?: CbomProperty[];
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

export interface CbomConversionLoss {
  path: string;
  field: string;
  reason: string;
}

export interface CbomConversionResult {
  document: CbomDocument;
  fromSpecVersion: string;
  toSpecVersion: CbomSpecVersion;
  lossy: boolean;
  losses: CbomConversionLoss[];
}

/**
 * CRI-Discovery capability façade (TX-P4-DISC / CRI-TRANSFORM-01-B13 + B32–B42 leaves).
 *
 * Curated re-exports from existing `discovery/` SoT, plus extracted leaves
 * hosted under this package. Intentionally **not** a
 * `export * from "../../discovery"` barrel. Does not merge Model A estate types
 * with Model B CBOM inventory (ADR 0002).
 */

export {
  CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE,
  CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE,
  CRI_DISCOVERY_CAPABILITY_ID,
  CRI_DISCOVERY_EXTRACTION,
  CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS,
  CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE,
  CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE,
  CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY,
  CRI_DISCOVERY_LEAF_EXTRACT_SCOPE,
  CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY,
  CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS,
  CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY,
  CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR,
  CRI_DISCOVERY_LEAF_EXTRACT_TYPES,
  CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE,
} from "./boundary";
export type {
  CriDiscoveryExtractionStatus,
  CriDiscoveryLeafExtractSafeFsStatus,
  CriDiscoveryLeafExtractConfidenceStatus,
  CriDiscoveryLeafExtractPrioritizeStatus,
  CriDiscoveryLeafExtractClassifyStatus,
  CriDiscoveryLeafExtractScopeStatus,
  CriDiscoveryLeafExtractIdentityStatus,
  CriDiscoveryLeafExtractTlsSemanticsStatus,
  CriDiscoveryLeafExtractInventoryCustodyStatus,
  CriDiscoveryLeafExtractOrchestratorStatus,
  CriDiscoveryLeafExtractTypesStatus,
  CriDiscoveryLeafExtractCbomBridgeStatus,
} from "./boundary";

/** B32 leaf extract — TOCTOU-safe filesystem helpers SoT now lives here. */
export {
  DiscoveryFsError,
  readFileNoFollowSync,
  readFileNoFollow,
  lstatNoThrow,
} from "./safe-fs";

/** B33 leaf extract — ADV-DISC-007 ordinal confidence bands SoT now lives here. */
export type {
  ConfidenceBand,
  CalibratedConfidence,
  ConfidenceCalibrationInput,
} from "./confidence";
export { calibrateConfidence, confidenceNotes } from "./confidence";

/** Dual-inventory Model B labels (shared-domain façade already on discovery). */
export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_B,
  INVENTORY_SOT_MODEL_B,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
  CRI_INVENTORY_RECONCILE_SCHEMA_VERSION,
  CRI_INVENTORY_RECONCILER_VERSION,
  reconcileDualInventories,
  assertReconcileHonesty,
  CRI_DISCOVERY_PLANNING_PROJECTION_SCHEMA_VERSION,
  CRI_DISCOVERY_PLANNING_PROJECTION_ID,
  projectDiscoveryInventoryForPlanning,
  assertPlanningProjectionHonesty,
  CRI_DISCOVERY_RI_PROJECTION_SCHEMA_VERSION,
  RI_CATALOG_IDS,
  projectDiscoveryInventoryForRi,
  assertDiscoveryRiProjectionHonesty,
} from "../../discovery/inventory-identity";
export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
  ModelAReconcileInput,
  ModelBReconcileInput,
  InventoryReconcileReport,
  CrossModelCorrespondence,
  InventoryPresenceRow,
  ModelBPlanningInput,
  DiscoveryPlanningProjectionResult,
  PlanningAssetCorrelation,
  PlanningUnresolvedAsset,
  ModelBRiInput,
  RiAssetMatchProjection,
  DiscoveryRiProjectionResult,
} from "../../discovery/inventory-identity";

/** B41 leaf extract — Model B inventory types (no Model A merge). */
export {
  DISCOVERY_SCHEMA_VERSION,
  DISCOVERY_PACKAGE_VERSION,
} from "./types";
export type {
  ObservationKind,
  SourceDetectionCategory,
  CryptographicRole,
  AssetType,
  AlgorithmFamily,
  QuantumClassification,
  CollectionStatus,
  CollectionSourceKind,
  CollectorExecutionState,
  DiscoveryEvidence,
  CryptographicAsset,
  CollectorFailure,
  DiscoveryObservation,
  DiscoveryRunResult,
  DiscoveryScope,
} from "./types";

/** B42 leaf extract — inventory → CycloneDX CBOM bridge (ADV-DISC-001/008). */
export { discoveryInventoryToCbom } from "./cbom-bridge";

/** COMPLETION-01 — synthetic Model-B → CBOM → RI → lab exposure evidence chain. */
export {
  CRI_EVIDENCE_CHAIN_ID,
  buildSyntheticEvidenceChain,
  assertEvidenceChainRefuseCrossModelMerge,
  assertLabExposureHonesty,
  evidenceChainFailClosedReasons,
} from "./evidence-chain";
export type {
  EvidenceChainResult,
  LabExposureRecord,
} from "./evidence-chain";

/** CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — Model B inventory → assess → plan bridge. */
export {
  CRI_DISCOVERY_PLAN_GOLDEN_PATH_ID,
  assessAndPlanFromDiscoveryInventory,
} from "./discovery-plan-bridge";
export type {
  DiscoveryPlanGoldenPathOptions,
  DiscoveryPlanGoldenPathResult,
} from "./discovery-plan-bridge";

/** CRI-DISCOVERY-RI-BINDING-01 — Model B inventory → RI applicability → optional Risk feed. */
export {
  CRI_DISCOVERY_RI_BINDING_ID,
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  RI_RANKING_DELTA_EXACT,
  RI_RANKING_DELTA_PARTIAL_PARAMS,
  bindDiscoveryInventoryToRiApplicability,
  assertDiscoveryRiBindingHonesty,
  noteClaimsDiscoveryRiInvent,
  rankingDeltaForMatchQuality,
  buildRankingDeltas,
  applyRiRiskFeedToAssessment,
} from "./discovery-ri-bridge";
export type {
  DiscoveryRiBindingOptions,
  DiscoveryRiBindingResult,
  RiRiskAnnotation,
  RiRankingDelta,
} from "./discovery-ri-bridge";
export {
  CBOM_AGGREGATION_CONTRACT_ID,
  CBOM_CONFIDENCE_POLICY,
  emitEvidenceProperties,
  emitRelatedAssetIdProperties,
  evidenceBackedDependsOn,
  evidenceSortKey,
  orderEvidenceRows,
  sortByBomRef,
} from "./cbom-aggregation";
export type { OrderedEvidence } from "./cbom-aggregation";
export {
  CBOM_FIELD_FIDELITY_CYCLE_ID,
  scoreDiscoveryCbomFieldFidelity,
} from "./cbom-field-fidelity";
export type {
  CbomFieldFidelityAxis,
  CbomFieldFidelityFinding,
  CbomFieldFidelityReport,
} from "./cbom-field-fidelity";

/** B40 leaf extract — multi-collector orchestration (local-first; no silent upload). */
export { listCollectors, runDiscovery } from "./orchestrator";

/** CRI-COLLECT-01 — certificates provenance bridge + execution state derivation. */
export {
  CERTIFICATES_COLLECTION_SOURCE_KIND,
  CERTIFICATES_EVIDENCE_REF_KIND,
  bridgeCertificatesSharedProvenance,
  withCertificatesProvenanceOverlay,
} from "./certificates-provenance";
export type { CertificatesProvenanceBridgeInput } from "./certificates-provenance";
/** CRI-COLLECT-02 — SSH provenance bridge (extends COLLECT-01 Option A). */
export {
  SSH_COLLECTION_SOURCE_KIND,
  SSH_EVIDENCE_REF_KIND,
  bridgeSshSharedProvenance,
  withSshProvenanceOverlay,
} from "./ssh-provenance";
export type { SshProvenanceBridgeInput } from "./ssh-provenance";
/** CRI-COLLECT-02 (SEC-REVIEW Stage 2) — Kubernetes TLS Secret provenance. */
export {
  K8S_TLS_COLLECTION_SOURCE_KIND,
  K8S_TLS_EVIDENCE_REF_KIND,
  bridgeK8sTlsSharedProvenance,
  withK8sTlsProvenanceOverlay,
} from "./k8s-tls-provenance";
export type { K8sTlsProvenanceBridgeInput } from "./k8s-tls-provenance";
/** CRI-COLLECT-03 — TLS terminator configuration provenance. */
export {
  TLS_CONFIG_COLLECTION_SOURCE_KIND,
  TLS_CONFIG_EVIDENCE_REF_KIND,
  bridgeTlsConfigSharedProvenance,
  withTlsConfigProvenanceOverlay,
} from "./tls-config-provenance";
export type { TlsConfigProvenanceBridgeInput } from "./tls-config-provenance";
/** CRI-DISCOVERY-APACHE-TLS-01 — Apache/httpd TLS config provenance. */
export {
  APACHE_TLS_COLLECTION_SOURCE_KIND,
  APACHE_TLS_EVIDENCE_REF_KIND,
  bridgeApacheTlsSharedProvenance,
  withApacheTlsProvenanceOverlay,
} from "./apache-tls-provenance";
export type { ApacheTlsProvenanceBridgeInput } from "./apache-tls-provenance";
/** CRI-DISCOVERY-PKCS12-01 — PKCS#12 public certBag provenance. */
export {
  PKCS12_COLLECTION_SOURCE_KIND,
  PKCS12_EVIDENCE_REF_KIND,
  bridgePkcs12SharedProvenance,
  withPkcs12ProvenanceOverlay,
} from "./pkcs12-provenance";
export type { Pkcs12ProvenanceBridgeInput } from "./pkcs12-provenance";
/** CRI-DISCOVERY-JWKS-01 — JWKS public JWK provenance. */
export {
  JWKS_COLLECTION_SOURCE_KIND,
  JWKS_EVIDENCE_REF_KIND,
  bridgeJwksSharedProvenance,
  withJwksProvenanceOverlay,
} from "./jwks-provenance";
export type { JwksProvenanceBridgeInput } from "./jwks-provenance";
export { deriveCollectorExecutionState } from "./execution-state";
export type { DeriveExecutionStateInput } from "./execution-state";

/** B35 leaf extract — classification helpers (not a production cutover grant). */
export {
  familyOf,
  classifyQuantum,
  applyClassification,
} from "./classify";

/** B34 leaf extract — priority guidance (recommendations only — not a cutover grant). */
export { explainMigrationPriority } from "./prioritize";
export type { MigrationRecommendation } from "./prioritize";

/** B36 leaf extract — discovery scope validation / containment helpers. */
export type { DiscoveryScopeInput } from "./scope";
export {
  DiscoveryScopeError,
  resolveFilesystemRoots,
  buildDiscoveryScope,
  assertPathInScope,
} from "./scope";

/** B37 leaf extract — stable asset identity / dedup helpers (E2E-EXP-02 honesty). */
export {
  computeAssetId,
  computeCertificateAssetId,
  fingerprintBytes,
  deduplicateAssets,
} from "./identity";

/** B38 leaf extract — ADV-DISC-004 active TLS negotiated semantics helpers. */
export type {
  ActiveTlsSemanticsInput,
  ActiveTlsSemantics,
} from "./tls-semantics";
export { deriveActiveTlsSemantics } from "./tls-semantics";

/** B39 leaf extract — INV-CUST inventory custody receipts (HMAC over verified bytes). */
export type { InventoryCustodyReceipt } from "./inventory-custody";
export {
  INVENTORY_CUSTODY_KIND,
  setInventoryCustodyKeyForTests,
  resetInventoryCustodyKeyForTests,
  mintInventoryCustodyReceiptForArtifact,
  verifyInventoryCustodyReceipt,
  findCustodyReceiptForBinding,
  mintInventoryCustodyReceiptsForAssets,
} from "./inventory-custody";


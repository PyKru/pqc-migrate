/**
 * CRI-RI capability façade (TX-P3-RI / CRI-TRANSFORM-01-B12 + B18 leaf).
 *
 * Curated re-exports from existing `cri/` SoT, plus extracted leaves hosted
 * under this package. Intentionally **not** a `export * from "../../cri"`
 * barrel — avoids expanding CRI-01/02 assurance claim surfaces.
 */

export {
  CRI_TRANSFORM_RI_EXTRACTION_SLICE,
  CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE,
  CRI_RI_CAPABILITY_ID,
  CRI_RI_EXTRACTION,
  CRI_RI_LEAF_EXTRACT,
} from "./boundary";
export type {
  CriRiExtractionStatus,
  CriRiLeafExtractStatus,
} from "./boundary";

/** B18 leaf extract — domain errors SoT now lives here. */
export { CriDomainError } from "./errors";
export type { CriErrorCode } from "./errors";

/** Shared-domain identity façades already hosted on cri. */
export {
  CRI_PARAMETER_IDENTITY_SCHEMA_VERSION,
  createAlgorithmFamilyRef,
  createAlgorithmRef,
  createParameterIdentityBundle,
  createParameterSetRef,
  hasParameterSetBinding,
} from "../../cri/parameter-identity";
export type {
  AlgorithmFamilyRef,
  AlgorithmRef,
  ParameterIdentityBundle,
  ParameterIdentityRef,
  ParameterSetRef,
} from "../../cri/parameter-identity";

export {
  CRI_HYBRID_COMPOSITION_SCHEMA_VERSION,
  createHybridComponentRef,
  createHybridCompositionRef,
  inferHybridCompositionKind,
  hybridLabelingImpliesAssurance,
  hybridComponentsImplyIndependence,
  hybridCompositionImpliesProductionCutover,
} from "../../cri/hybrid-composition";
export type {
  ClassicalComponentRisk,
  HybridComponentRef,
  HybridComponentRole,
  HybridCompositionKind,
  HybridCompositionRef,
} from "../../cri/hybrid-composition";

/** Applicability engine — preserve family≠parameter silent-applicable guards. */
export {
  assessApplicableEligibility,
  evaluateApplicability,
  assertNoSilentFamilyApplicable,
} from "../../cri/applicability";
export type {
  EvaluateApplicabilityInput,
  EvaluateApplicabilityResult,
} from "../../cri/applicability";

/**
 * Research ingest with quarantine/provenance defaults.
 * New sources remain QUARANTINED (cri/ingest SoT) — façade must not weaken that.
 */
export {
  ingestResearchSource,
  verifySourceIntegrity,
  extractClaims,
} from "../../cri/ingest";
export type {
  IngestResult,
  VerifySourceIntegrityResult,
  ExtractClaimsResult,
} from "../../cri/ingest";

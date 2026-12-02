/**
 * CRI-RI capability façade (TX-P3-RI first slice / CRI-TRANSFORM-01-B12).
 *
 * Curated re-exports from existing `cri/` SoT. Intentionally **not** a
 * `export * from "../../cri"` barrel — avoids expanding CRI-01/02 assurance
 * claim surfaces. Quarantine ingest, applicability, and shared identity
 * contracts are preserved as-is.
 */

export {
  CRI_TRANSFORM_RI_EXTRACTION_SLICE,
  CRI_RI_CAPABILITY_ID,
  CRI_RI_EXTRACTION,
} from "./boundary";
export type { CriRiExtractionStatus } from "./boundary";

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

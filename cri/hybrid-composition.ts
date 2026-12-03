/**
 * CRI-RI façade for shared hybrid/classical-component labels (CRI-TRANSFORM-01-B09).
 * SoT: `shared/domain/cryptography/hybrid-composition.ts`.
 * Full hybrid-assurance analysis remains in `./hybrid-assurance-analysis.ts`.
 */
export {
  CRI_HYBRID_COMPOSITION_SCHEMA_VERSION,
  createHybridComponentRef,
  createHybridCompositionRef,
  inferHybridCompositionKind,
  hybridLabelingImpliesAssurance,
  hybridComponentsImplyIndependence,
  hybridCompositionImpliesProductionCutover,
} from "../shared/domain/cryptography/hybrid-composition";

export type {
  ClassicalComponentRisk,
  HybridComponentRef,
  HybridComponentRole,
  HybridCompositionKind,
  HybridCompositionRef,
} from "../shared/domain/cryptography/hybrid-composition";

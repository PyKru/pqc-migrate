/**
 * CRI shared research intelligence — CRI-ENGINEERING-01…15 + A1 advance + CRI-03 diversity + CRI-04 hybrid + CRI-05 agility.
 */
export * from "./types";
export * from "./parameter-identity";
export * from "./hybrid-composition";
export * from "./ids";
export * from "./errors";
export * from "./store";
export * from "./catalog";
export * from "./ingest";
export * from "./attack-assessment";
export * from "./applicability";
export * from "./lifecycle";
export * from "./pipeline";
export * from "./classification-consistency";
export * from "./foundation-analysis";
export * from "./complexity-analysis";
export * from "./impact-analysis";
export * from "./claim-content";
export * from "./operator-auth";
export * from "./operational-reconciliation";
export * from "./ops-process-lock";
export * from "./ops-hardening";
export * from "./controlled-pilot-acceptance";
export * from "./eng17-ir-limitations";
export * from "./ingest-scale-authorization-gate";
export * from "./continuous-ingest";
export * from "./scale-validation";
export * from "./cri-00-residual-disposition";
export * from "./cri-00-org-disposition-scaffolding";
export * from "./broker-custody-receipt";
export * from "./a1-custody-live-broker";
export * from "./cri-03-authorization";
export * from "./diversity-analysis";
export * from "./cri-04-authorization";
export * from "./hybrid-assurance-analysis";
export * from "./cri-05-authorization";
export * from "./agility-analysis";
export * from "./external-hold-scaffolding";
export { runModuleLweEndToEnd, MODULE_LWE_FIXTURE } from "./cases/module-lwe-e2e";
export {
  runCirgAnthropicEndToEnd,
  CIRG_FIXTURE,
  CIRG_SOURCE_URI,
} from "./cases/cirg-anthropic-e2e";
export type {
  CirgEndToEndResult,
  CirgPipelineStage,
} from "./cases/cirg-anthropic-e2e";
export {
  runResearchToAssetImpactDemo,
  IMPACT_INVENTORY_FIXTURE,
  loadImpactInventoryFixture,
} from "./cases/research-to-asset-impact-e2e";
export type { ResearchToAssetImpactDemoResult } from "./cases/research-to-asset-impact-e2e";

/**
 * CVR-01 Phase 3 — exposure determination, risk prioritization, pipeline.
 *
 * SoT after CRI-TRANSFORM-01-B73 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/exposure/` (compat barrel retained at old path).
 * Does not reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or
 * expand Phase 3 product scope beyond existing code.
 */
export {
  decideExposureAuthority,
  assertOrgAuthoritativeConfirmedAllowed,
} from "./trust-gate";
export type { ExposureAuthorityDecision } from "./trust-gate";
export { determineExposures } from "./determine";
export type {
  DetermineExposuresInput,
  DetermineExposuresResult,
} from "./determine";
export { prioritizeRisks } from "./risk";
export type {
  PrioritizeRisksInput,
  PrioritizeRisksResult,
} from "./risk";
export { runPhase3ExposurePipeline } from "./pipeline";
export type {
  Phase3PipelineInput,
  Phase3PipelineResult,
} from "./pipeline";
export { runSyntheticPhase3Demo } from "./demo";
export type { Phase3DemoResult } from "./demo";

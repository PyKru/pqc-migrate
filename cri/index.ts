/**
 * CRI shared research intelligence — CRI-ENGINEERING-01…08 vertical slice.
 */
export * from "./types";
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

/**
 * Compatibility re-export (CRI-TRANSFORM-01-B73).
 *
 * SoT moved to `capabilities/assurance/exposure/pipeline.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export { runPhase3ExposurePipeline } from "../../capabilities/assurance/exposure/pipeline";
export type {
  Phase3PipelineInput,
  Phase3PipelineResult,
} from "../../capabilities/assurance/exposure/pipeline";

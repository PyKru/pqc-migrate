/**
 * Compatibility re-export (CRI-TRANSFORM-01-B73).
 *
 * SoT moved to `capabilities/assurance/exposure/risk.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export { prioritizeRisks } from "../../capabilities/assurance/exposure/risk";
export type {
  PrioritizeRisksInput,
  PrioritizeRisksResult,
} from "../../capabilities/assurance/exposure/risk";

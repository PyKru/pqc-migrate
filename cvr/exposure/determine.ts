/**
 * Compatibility re-export (CRI-TRANSFORM-01-B73).
 *
 * SoT moved to `capabilities/assurance/exposure/determine.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export { determineExposures } from "../../capabilities/assurance/exposure/determine";
export type {
  DetermineExposuresInput,
  DetermineExposuresResult,
} from "../../capabilities/assurance/exposure/determine";

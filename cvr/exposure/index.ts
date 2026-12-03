/**
 * Compatibility re-export barrel (CRI-TRANSFORM-01-B73).
 *
 * SoT moved to `capabilities/assurance/exposure/`. This path remains for
 * existing importers; do not add new logic here. Directory extract of the
 * exposure package only — not a mass move; does not weaken evidence isolation /
 * identity / auth, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, invent
 * ACCEPTED_RISK owners, or expand Phase 3 product scope.
 */
export {
  decideExposureAuthority,
  assertOrgAuthoritativeConfirmedAllowed,
  determineExposures,
  prioritizeRisks,
  runPhase3ExposurePipeline,
  runSyntheticPhase3Demo,
} from "../../capabilities/assurance/exposure";
export type {
  ExposureAuthorityDecision,
  DetermineExposuresInput,
  DetermineExposuresResult,
  PrioritizeRisksInput,
  PrioritizeRisksResult,
  Phase3PipelineInput,
  Phase3PipelineResult,
  Phase3DemoResult,
} from "../../capabilities/assurance/exposure";

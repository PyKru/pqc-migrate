/**
 * Compatibility re-export (CRI-TRANSFORM-01-B60).
 *
 * SoT moved to `capabilities/assurance/approval-binding.ts`. This path remains
 * for existing importers; do not add new logic here. Plan approval binding
 * helpers only — does not weaken evidence isolation / identity / auth or
 * rewrite verdicts.
 */
export {
  computePlanApprovalBinding,
  approvalBindingsEqual,
  isPlanApprovalBindingCurrent,
  invalidateStalePlanApprovals,
} from "../capabilities/assurance/approval-binding";

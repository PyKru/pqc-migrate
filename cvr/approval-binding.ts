/**
 * Plan approval ↔ assessment version binding.
 * Approvals authorize an immutable ID set; divergence invalidates approval.
 */
import { digestCanonical } from "./ids";
import type {
  CvrCaseAggregate,
  CvrId,
  PlanApprovalBinding,
  ResponsePlan,
} from "./types";

export function computePlanApprovalBinding(
  agg: CvrCaseAggregate,
  plan: ResponsePlan,
): PlanApprovalBinding {
  const claimSet = new Set(plan.claimIds);
  const researchAssessmentIds = Object.values(agg.researchAssessments)
    .filter((a) => a.caseId === plan.caseId && claimSet.has(a.claimId))
    .map((a) => a.assessmentId)
    .sort();
  const exposureAssessmentIds = Object.values(agg.exposures)
    .filter((e) => e.caseId === plan.caseId && claimSet.has(e.claimId))
    .map((e) => e.exposureAssessmentId)
    .sort();
  const exposureSet = new Set(exposureAssessmentIds);
  const riskAssessmentIds = Object.values(agg.risks)
    .filter(
      (r) =>
        r.caseId === plan.caseId && exposureSet.has(r.exposureAssessmentId),
    )
    .map((r) => r.riskAssessmentId)
    .sort();
  return {
    planId: plan.responsePlanId,
    planVersion: plan.planVersion,
    researchAssessmentIds,
    exposureAssessmentIds,
    riskAssessmentIds,
    recommendationIds: [...plan.recommendationIds].sort(),
  };
}

export function approvalBindingsEqual(
  a: PlanApprovalBinding,
  b: PlanApprovalBinding,
): boolean {
  return digestCanonical(a) === digestCanonical(b);
}

export function isPlanApprovalBindingCurrent(
  agg: CvrCaseAggregate,
  plan: ResponsePlan,
): boolean {
  if (plan.approvalStatus !== "approved" || !plan.approvalBinding) {
    return false;
  }
  const live = computePlanApprovalBinding(agg, plan);
  return approvalBindingsEqual(plan.approvalBinding, live);
}

/**
 * Invalidate any approved plan whose live assessment/plan binding diverged.
 * Returns plan IDs invalidated.
 */
export function invalidateStalePlanApprovals(agg: CvrCaseAggregate): CvrId[] {
  const invalidated: CvrId[] = [];
  for (const plan of Object.values(agg.plans)) {
    if (plan.approvalStatus !== "approved") continue;
    if (!plan.approvalBinding) {
      plan.approvalStatus = "invalidated";
      plan.approvedAt = undefined;
      invalidated.push(plan.responsePlanId);
      continue;
    }
    const live = computePlanApprovalBinding(agg, plan);
    if (!approvalBindingsEqual(plan.approvalBinding, live)) {
      plan.approvalStatus = "invalidated";
      plan.approvedAt = undefined;
      invalidated.push(plan.responsePlanId);
    }
  }
  return invalidated;
}

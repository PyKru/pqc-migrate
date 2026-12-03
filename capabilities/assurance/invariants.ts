/**
 * CRI-Assurance CVR aggregate invariants — SoT after
 * CRI-TRANSFORM-01-B61 leaf extract (TX-P6-ASR seventh reversible leaf).
 *
 * Extracted from `cvr/invariants.ts` (compatibility re-export retained at old
 * path). Aggregate invariant checks only — does not weaken evidence isolation /
 * identity / auth, and does not rewrite assurance verdicts. Holds unchanged.
 */

import { canTransition } from "./state-machine";
import { verifyHistoryChain } from "./history";
import {
  approvalBindingsEqual,
  isPlanApprovalBindingCurrent,
} from "./approval-binding";
import { CvrDomainError } from "./errors";
import type { CvrCaseAggregate, CvrCaseState, CvrId } from "./types";

export function assertNoSupersessionCycles(
  edges: Array<{ id: CvrId; supersedes?: CvrId }>,
  label: string,
): void {
  const byId = new Map(edges.map((e) => [e.id, e.supersedes]));
  for (const start of byId.keys()) {
    const seen = new Set<CvrId>();
    let cur: CvrId | undefined = start;
    while (cur) {
      if (seen.has(cur)) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          `${label} supersession cycle detected at ${cur}`,
          { start },
        );
      }
      seen.add(cur);
      cur = byId.get(cur);
    }
  }
}

/** Semantic prerequisites for terminal / high-risk states. */
export function assertStatePrerequisites(
  agg: CvrCaseAggregate,
  state: CvrCaseState = agg.case.state,
): void {
  const caseId = agg.case.caseId;

  if (state === "RESOLVED") {
    const ops = Object.values(agg.operations).filter((o) => o.caseId === caseId);
    if (ops.length === 0) {
      throw new CvrDomainError(
        "INVALID_TRANSITION",
        "RESOLVED requires at least one case-bound operation with outcome=passed validation",
      );
    }
    const vals = Object.values(agg.validations).filter((v) => v.caseId === caseId);
    const latestByOp = new Map<string, (typeof vals)[number]>();
    for (const v of vals) {
      const prev = latestByOp.get(v.operationId);
      if (!prev || v.verifiedAt >= prev.verifiedAt) {
        latestByOp.set(v.operationId, v);
      }
    }
    for (const op of ops) {
      const latest = latestByOp.get(op.operationId);
      if (!latest) {
        throw new CvrDomainError(
          "INVALID_TRANSITION",
          `RESOLVED requires validation for every operation (missing: ${op.operationId})`,
        );
      }
      if (latest.outcome !== "passed") {
        throw new CvrDomainError(
          "INVALID_TRANSITION",
          `RESOLVED requires latest validation outcome=passed for operation ${op.operationId} (got ${latest.outcome})`,
        );
      }
    }
  }

  if (state === "CLOSED_WITH_RESIDUAL_RISK") {
    const acc = agg.case.residualRiskAcceptance;
    if (!acc) {
      throw new CvrDomainError(
        "INVALID_TRANSITION",
        "CLOSED_WITH_RESIDUAL_RISK requires residualRiskAcceptance",
      );
    }
    const plan = agg.plans[acc.planId];
    if (!plan || plan.caseId !== caseId) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        "residualRiskAcceptance.planId missing or cross-case",
      );
    }
    if (plan.approvalStatus !== "approved") {
      throw new CvrDomainError(
        "INVALID_TRANSITION",
        "CLOSED_WITH_RESIDUAL_RISK requires a currently approved plan (not invalidated/stale)",
        { planId: acc.planId, approvalStatus: plan.approvalStatus },
      );
    }
    if (!plan.approvalBinding) {
      throw new CvrDomainError(
        "INVALID_TRANSITION",
        "CLOSED_WITH_RESIDUAL_RISK requires plan.approvalBinding",
      );
    }
    if (acc.planVersion !== plan.planVersion) {
      throw new CvrDomainError(
        "INVALID_TRANSITION",
        `residualRiskAcceptance.planVersion ${acc.planVersion} != plan ${plan.planVersion}`,
      );
    }
    if (!approvalBindingsEqual(acc.approvalBinding, plan.approvalBinding)) {
      throw new CvrDomainError(
        "INVALID_TRANSITION",
        "residualRiskAcceptance.approvalBinding does not match plan.approvalBinding",
      );
    }
    if (!isPlanApprovalBindingCurrent(agg, plan)) {
      throw new CvrDomainError(
        "INVALID_TRANSITION",
        "plan approvalBinding is stale relative to current assessment versions",
      );
    }
  }
}

export function assertAggregateInvariants(agg: CvrCaseAggregate): void {
  const caseId = agg.case.caseId;
  if (agg.case.caseId !== caseId) {
    throw new CvrDomainError("CORRUPT_STORE", "case identity mismatch");
  }

  const hist = verifyHistoryChain(agg.history);
  if (!hist.ok) {
    throw new CvrDomainError("CORRUPT_STORE", hist.detail);
  }
  if (agg.history.length === 0) {
    throw new CvrDomainError("CORRUPT_STORE", "history must not be empty");
  }
  const genesis = agg.history[0]!;
  if (genesis.kind !== "case_created" || genesis.sequence !== 1) {
    throw new CvrDomainError(
      "CORRUPT_STORE",
      "history must begin with case_created at sequence 1",
    );
  }
  if (genesis.caseId !== caseId) {
    throw new CvrDomainError(
      "CROSS_CASE_ISOLATION",
      `genesis history caseId mismatch`,
    );
  }
  if (genesis.payload.caseId !== caseId) {
    throw new CvrDomainError(
      "CORRUPT_STORE",
      "case_created payload.caseId must bind case identity",
    );
  }
  for (const h of agg.history) {
    if (h.caseId !== caseId) {
      throw new CvrDomainError(
        "CROSS_CASE_ISOLATION",
        `history entry ${h.entryId} caseId mismatch`,
      );
    }
  }

  // Reconstruct state from transition history and compare
  let reconstructed: CvrCaseState | null = null;
  for (const h of agg.history) {
    if (h.kind === "case_created") {
      if (reconstructed !== null) {
        throw new CvrDomainError(
          "CORRUPT_STORE",
          "duplicate case_created in history",
        );
      }
      reconstructed = "INGESTED";
    } else if (h.kind === "state_transition") {
      const from = h.payload.from as CvrCaseState;
      const to = h.payload.to as CvrCaseState;
      if (reconstructed !== null && from !== reconstructed) {
        throw new CvrDomainError(
          "CORRUPT_STORE",
          `history transition from=${from} but reconstructed state=${reconstructed}`,
        );
      }
      if (reconstructed !== null && !canTransition(from, to)) {
        throw new CvrDomainError(
          "INVALID_TRANSITION",
          `history contains invalid transition ${from} → ${to}`,
        );
      }
      reconstructed = to;
    }
  }
  if (reconstructed !== null && reconstructed !== agg.case.state) {
    throw new CvrDomainError(
      "CORRUPT_STORE",
      `case.state ${agg.case.state} does not match history tip state ${reconstructed}`,
    );
  }

  assertStatePrerequisites(agg);

  // Entity case isolation
  const checkCase = (id: string, entityCaseId: string, label: string) => {
    if (entityCaseId !== caseId) {
      throw new CvrDomainError(
        "CROSS_CASE_ISOLATION",
        `${label} ${id} belongs to ${entityCaseId}, not ${caseId}`,
      );
    }
  };
  for (const d of Object.values(agg.disclosures)) checkCase(d.disclosureId, d.caseId, "disclosure");
  for (const c of Object.values(agg.claims)) {
    checkCase(c.claimId, c.caseId, "claim");
    if (!agg.disclosures[c.disclosureId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `claim ${c.claimId} disclosure missing`,
      );
    }
  }
  for (const s of Object.values(agg.scopes)) {
    checkCase(s.scopeId, s.caseId, "scope");
    if (!agg.claims[s.claimId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `scope ${s.scopeId} claim missing`,
      );
    }
  }
  for (const e of Object.values(agg.exposures)) {
    checkCase(e.exposureAssessmentId, e.caseId, "exposure");
    if (!agg.claims[e.claimId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `exposure ${e.exposureAssessmentId} claim missing`,
      );
    }
    if (e.findingScopeId) {
      const scope = agg.scopes[e.findingScopeId];
      if (!scope) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `exposure findingScopeId missing: ${e.findingScopeId}`,
        );
      }
      if (scope.claimId !== e.claimId) {
        throw new CvrDomainError(
          "MISSING_RELATIONSHIP",
          `exposure scope ${e.findingScopeId} belongs to claim ${scope.claimId}, not ${e.claimId}`,
        );
      }
    }
  }
  for (const r of Object.values(agg.risks)) {
    checkCase(r.riskAssessmentId, r.caseId, "risk");
    if (!agg.exposures[r.exposureAssessmentId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `risk exposure missing: ${r.exposureAssessmentId}`,
      );
    }
  }
  for (const rec of Object.values(agg.recommendations)) {
    checkCase(rec.recommendationId, rec.caseId, "recommendation");
    if (!agg.claims[rec.claimId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `recommendation claim missing: ${rec.claimId}`,
      );
    }
  }
  for (const p of Object.values(agg.plans)) {
    checkCase(p.responsePlanId, p.caseId, "plan");
  }
  for (const op of Object.values(agg.operations)) {
    checkCase(op.operationId, op.caseId, "operation");
  }
  for (const v of Object.values(agg.validations)) {
    checkCase(v.validationId, v.caseId, "validation");
    const op = agg.operations[v.operationId];
    if (!op) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `validation operation missing: ${v.operationId}`,
      );
    }
    if (op.assetId !== v.assetId) {
      throw new CvrDomainError(
        "CROSS_CASE_ISOLATION",
        `validation asset mismatch for ${v.validationId}`,
      );
    }
  }

  // M2: COMPLETED expert review requires authoritative review record (raw status insufficient)
  for (const a of Object.values(agg.researchAssessments)) {
    checkCase(a.assessmentId, a.caseId, "researchAssessment");
    if (a.expertReviewState === "COMPLETED") {
      const hasRecord = (a.notes ?? []).some((n) =>
        n.startsWith("expertReviewRecord:"),
      );
      if (!hasRecord) {
        throw new CvrDomainError(
          "INVALID_ARGUMENT",
          `researchAssessment ${a.assessmentId} COMPLETED without expertReviewRecord`,
        );
      }
    }
  }

  assertNoSupersessionCycles(
    Object.values(agg.researchAssessments).map((a) => ({
      id: a.assessmentId,
      supersedes: a.supersedesAssessmentId,
    })),
    "researchAssessment",
  );
  assertNoSupersessionCycles(
    Object.values(agg.exposures).map((a) => ({
      id: a.exposureAssessmentId,
      supersedes: a.supersedesAssessmentId,
    })),
    "exposureAssessment",
  );
  assertNoSupersessionCycles(
    Object.values(agg.risks).map((a) => ({
      id: a.riskAssessmentId,
      supersedes: a.supersedesRiskAssessmentId,
    })),
    "riskAssessment",
  );
  assertNoSupersessionCycles(
    Object.values(agg.recommendations).map((a) => ({
      id: a.recommendationId,
      supersedes: a.supersedesRecommendationId,
    })),
    "recommendation",
  );
  assertNoSupersessionCycles(
    Object.values(agg.plans).map((a) => ({
      id: a.responsePlanId,
      supersedes: a.supersedesPlanId,
    })),
    "responsePlan",
  );
  assertNoSupersessionCycles(
    Object.values(agg.claims).map((a) => ({
      id: a.claimId,
      supersedes: a.supersedesClaimId,
    })),
    "claim",
  );
  assertNoSupersessionCycles(
    Object.values(agg.disclosures).map((a) => ({
      id: a.disclosureId,
      supersedes: a.supersedesDisclosureId,
    })),
    "disclosure",
  );
}

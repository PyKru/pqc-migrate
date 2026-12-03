/**
 * CRI-Assurance CVR case state machine — SoT after
 * CRI-TRANSFORM-01-B57 leaf extract (TX-P6-ASR third reversible leaf).
 *
 * Extracted from `cvr/state-machine.ts` (compatibility re-export retained at
 * old path). Transition guards only — does not weaken evidence isolation /
 * identity / auth, and does not rewrite assurance verdicts. Holds unchanged.
 */
import type { CvrCaseState } from "../../cvr/types";
import { CvrDomainError } from "./errors";

const ALLOWED: Record<CvrCaseState, readonly CvrCaseState[]> = {
  INGESTED: ["UNDER_ASSESSMENT", "AWAITING_EXPERT_REVIEW"],
  UNDER_ASSESSMENT: [
    "AWAITING_EXPERT_REVIEW",
    "EXPOSURE_ASSESSED",
    "REASSESSMENT_REQUIRED",
  ],
  AWAITING_EXPERT_REVIEW: [
    "UNDER_ASSESSMENT",
    "EXPOSURE_ASSESSED",
    "REASSESSMENT_REQUIRED",
  ],
  EXPOSURE_ASSESSED: ["PLAN_READY", "AWAITING_EXPERT_REVIEW", "REASSESSMENT_REQUIRED"],
  PLAN_READY: ["AWAITING_APPROVAL", "REASSESSMENT_REQUIRED"],
  AWAITING_APPROVAL: ["APPROVED", "PLAN_READY", "REASSESSMENT_REQUIRED"],
  APPROVED: ["IN_PROGRESS", "AWAITING_APPROVAL", "REASSESSMENT_REQUIRED"],
  IN_PROGRESS: [
    "VALIDATION_PENDING",
    "PARTIALLY_RESOLVED",
    "REASSESSMENT_REQUIRED",
  ],
  VALIDATION_PENDING: [
    "PARTIALLY_RESOLVED",
    "RESOLVED",
    "CLOSED_WITH_RESIDUAL_RISK",
    "IN_PROGRESS",
    "REASSESSMENT_REQUIRED",
  ],
  PARTIALLY_RESOLVED: [
    "IN_PROGRESS",
    "VALIDATION_PENDING",
    "CLOSED_WITH_RESIDUAL_RISK",
    "REASSESSMENT_REQUIRED",
  ],
  RESOLVED: ["REASSESSMENT_REQUIRED"],
  CLOSED_WITH_RESIDUAL_RISK: ["REASSESSMENT_REQUIRED"],
  REASSESSMENT_REQUIRED: [
    "UNDER_ASSESSMENT",
    "AWAITING_EXPERT_REVIEW",
    "EXPOSURE_ASSESSED",
  ],
};

export const CVR_CASE_STATES = Object.keys(ALLOWED) as CvrCaseState[];

export function canTransition(from: CvrCaseState, to: CvrCaseState): boolean {
  if (from === to) return false;
  return (ALLOWED[from] ?? []).includes(to);
}

export function assertTransition(from: CvrCaseState, to: CvrCaseState): void {
  if (!canTransition(from, to)) {
    throw new CvrDomainError(
      "INVALID_TRANSITION",
      `Invalid case transition ${from} → ${to}`,
      { from, to, allowed: [...(ALLOWED[from] ?? [])] },
    );
  }
}

export function allowedTransitions(from: CvrCaseState): CvrCaseState[] {
  return [...(ALLOWED[from] ?? [])];
}

/**
 * RESOLVED is never reachable from plan-only or command-success alone.
 * Phase 1 encodes that as: RESOLVED only from VALIDATION_PENDING.
 */
export function resolutionRequiresValidation(to: CvrCaseState): boolean {
  return to === "RESOLVED";
}

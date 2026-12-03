/**
 * Phase 3 exposure authority gate.
 *
 * Lab / synthetic / explicitly-untrusted assessments may emit exposure states
 * including CONFIRMED_AFFECTED as LAB_NON_AUTHORITATIVE labels.
 *
 * Org-authoritative CONFIRMED alerts are blocked while CRI-00 is on
 * EXTERNAL_HOLD (owners unknown / ACCEPTED_RISK=0).
 
 *
 * SoT after CRI-TRANSFORM-01-B73 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/exposure/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import {
  PHASE3_AUTHORIZED_TRUST_CLASS,
  PHASE3_CRI00_DISPOSITION,
  PHASE3_CRI00_TRACKING,
  PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE,
  PHASE3_OWNER_STATE,
} from "../phase-3-authorization";
import type { CvrExposureState } from "../types";
import type { ExposureAuthorityLabel } from "../organizational-exposure/types";

export interface ExposureAuthorityDecision {
  authorityLabel: ExposureAuthorityLabel;
  orgAuthoritative: boolean;
  cri00HoldApplied: boolean;
  trustClass: typeof PHASE3_AUTHORIZED_TRUST_CLASS;
  notes: string[];
}

/**
 * Always non-authoritative under current CRI-00 EXTERNAL_HOLD.
 * Even CONFIRMED_AFFECTED is a lab label, not an org vulnerability alert.
 */
export function decideExposureAuthority(
  exposureState: CvrExposureState,
): ExposureAuthorityDecision {
  const notes = [
    `CRI-00 tracking=${PHASE3_CRI00_TRACKING}; disposition=${PHASE3_CRI00_DISPOSITION}`,
    `owners=${PHASE3_OWNER_STATE}; ACCEPTED_RISK=0`,
    `trustClass=${PHASE3_AUTHORIZED_TRUST_CLASS}`,
  ];

  if (exposureState === "CONFIRMED_AFFECTED") {
    notes.push(
      `${PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE}: CONFIRMED_AFFECTED emitted as LAB_NON_AUTHORITATIVE only`,
    );
  }

  return {
    authorityLabel: "LAB_NON_AUTHORITATIVE",
    orgAuthoritative: false,
    cri00HoldApplied: true,
    trustClass: PHASE3_AUTHORIZED_TRUST_CLASS,
    notes,
  };
}

/** Refuse attempts to mark org-authoritative CONFIRMED under hold. */
export function assertOrgAuthoritativeConfirmedAllowed(
  requestedOrgAuthoritative: boolean,
  exposureState: CvrExposureState,
): void {
  if (
    requestedOrgAuthoritative &&
    exposureState === "CONFIRMED_AFFECTED"
  ) {
    throw new Error(
      `Org-authoritative CONFIRMED_AFFECTED refused: ${PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE}`,
    );
  }
}

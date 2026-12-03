/**
 * Phase 3 pipeline: org match → exposure determination → risk prioritization.
 
 *
 * SoT after CRI-TRANSFORM-01-B73 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/exposure/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import type { CvrCaseService } from "../service";
import type { CvrId } from "../types";
import {
  matchOrganizationalAssets,
  type OrgAssetInput,
  type OrgMatchRunResult,
} from "../organizational-exposure";
import {
  determineExposures,
  type DetermineExposuresResult,
} from "./determine";
import { prioritizeRisks, type PrioritizeRisksResult } from "./risk";
import { assertTransition } from "../state-machine";

export interface Phase3PipelineInput {
  caseId: CvrId;
  scopeId: CvrId;
  assets: OrgAssetInput[];
  persist?: boolean;
  advanceCaseState?: boolean;
  assessedAt?: string;
  seedPrefix?: string;
}

export interface Phase3PipelineResult {
  match: OrgMatchRunResult;
  exposures: DetermineExposuresResult;
  risks: PrioritizeRisksResult;
  caseState?: string;
  organizationalAlertAuthoritative: false;
  notes: string[];
}

/**
 * Run Phase 3 organizational exposure pipeline for one technical scope.
 * Never emits org-authoritative vulnerability alerts under CRI-00 hold.
 */
export function runPhase3ExposurePipeline(
  service: CvrCaseService,
  input: Phase3PipelineInput,
): Phase3PipelineResult {
  const match = matchOrganizationalAssets(service, {
    caseId: input.caseId,
    scopeId: input.scopeId,
    assets: input.assets,
    matchedAt: input.assessedAt,
  });

  const exposures = determineExposures(service, {
    caseId: input.caseId,
    matches: match.matches,
    assessedAt: input.assessedAt,
    seedPrefix: input.seedPrefix,
    persist: input.persist,
  });

  const risks = prioritizeRisks(service, {
    caseId: input.caseId,
    exposures: exposures.exposures,
    assets: input.assets,
    assessedAt: input.assessedAt,
    seedPrefix: input.seedPrefix,
    persist: input.persist,
  });

  let caseState: string | undefined;
  if (input.advanceCaseState && input.persist && exposures.persistedIds.length > 0) {
    const agg = service.getCase(input.caseId);
    const from = agg.case.state;
    if (from !== "EXPOSURE_ASSESSED") {
      assertTransition(from, "EXPOSURE_ASSESSED");
      service.transition(
        input.caseId,
        "EXPOSURE_ASSESSED",
        "phase3-exposure-pipeline",
      );
    }
    caseState = service.getCase(input.caseId).case.state;
  } else {
    caseState = service.getCase(input.caseId).case.state;
  }

  return {
    match,
    exposures,
    risks,
    caseState,
    organizationalAlertAuthoritative: false,
    notes: [
      ...match.notes,
      ...exposures.notes,
      ...risks.notes,
      "Phase 3 pipeline complete — lab/non-authoritative only under CRI-00 EXTERNAL_HOLD.",
    ],
  };
}

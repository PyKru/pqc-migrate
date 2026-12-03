/**
 * Phase 2 research pipeline orchestration.
 * Research Source → Ingestion → Provenance → Extraction → Normalization → Assessment → Scope
 
 *
 * SoT after CRI-TRANSFORM-01-B74 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/research/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import path from "node:path";
import type { CvrCaseService } from "../service";
import type { CvrCaseStore } from "../store";
import type { CvrId } from "../types";
import { assessClaim, type AssessClaimResult } from "./assess";
import { extractClaimsFromDisclosure, type ExtractClaimsResult } from "./extract";
import {
  ingestResearchArtifact,
  type IngestResearchResult,
  type ResearchArtifactInput,
  verifyDisclosureArtifact,
} from "./ingest";
import { normalizeAllClaims, type NormalizedClaimView } from "./normalize";
import {
  assessTechnicalScope,
  type ScopeAssessmentResult,
} from "./scope";

export interface PipelineRunInput {
  caseId: CvrId;
  artifact: ResearchArtifactInput;
  repoRoot?: string;
  assess?: boolean;
  scope?: boolean;
  assessmentSeed?: string;
  scopeSeed?: string;
}

export interface PipelineRunResult {
  ingest: IngestResearchResult;
  extract?: ExtractClaimsResult;
  normalized: NormalizedClaimView[];
  assessments: AssessClaimResult[];
  scopes: ScopeAssessmentResult[];
  evidenceVerification: { ok: boolean; detail: string };
  /** Explicit non-goal: no organizational vulnerability alert is emitted. */
  organizationalAlertEmitted: false;
}

/**
 * Run the Phase 2 research intelligence pipeline for one artifact.
 * Never emits organizational vulnerability alerts.
 */
export function runResearchPipeline(
  service: CvrCaseService,
  store: CvrCaseStore,
  input: PipelineRunInput,
): PipelineRunResult {
  const ingest = ingestResearchArtifact(
    service,
    store,
    input.caseId,
    input.artifact,
    { repoRoot: input.repoRoot },
  );

  const evidenceVerification = verifyDisclosureArtifact(
    store,
    input.caseId,
    ingest.disclosure.disclosureId,
  );

  // F1: fail-closed — do not extract/assess/scope against non-intact artifacts
  if (
    !evidenceVerification.ok &&
    ingest.disclosure.retrievalStatus !== "unavailable"
  ) {
    return {
      ingest,
      extract: {
        claims: [],
        warnings: [
          `pipeline halted: artifact integrity failure — ${evidenceVerification.detail}`,
        ],
      },
      normalized: [],
      assessments: [],
      scopes: [],
      evidenceVerification,
      organizationalAlertEmitted: false,
    };
  }

  let extract: ExtractClaimsResult | undefined;
  const assessments: AssessClaimResult[] = [];
  const scopes: ScopeAssessmentResult[] = [];

  const existingClaims = Object.values(service.getCase(input.caseId).claims).filter(
    (c) => c.disclosureId === ingest.disclosure.disclosureId,
  );
  if (existingClaims.length === 0) {
    try {
      extract = extractClaimsFromDisclosure(
        service,
        input.caseId,
        ingest.disclosure.disclosureId,
        { refuseHumanReviewedLabel: true },
      );
    } catch {
      // Headline-only / unsupported prose: keep provenance, no invented claims
      extract = { claims: [], warnings: ["no structured claims extracted"] };
    }
  } else {
    extract = { claims: existingClaims, warnings: [] };
  }

  const normalized = normalizeAllClaims(
    service,
    input.caseId,
    ingest.disclosure.disclosureId,
  );

  if (input.assess !== false) {
    const claims = Object.values(service.getCase(input.caseId).claims).filter(
      (c) => c.disclosureId === ingest.disclosure.disclosureId,
    );
    let i = 0;
    for (const claim of claims) {
      const existing = Object.values(
        service.getCase(input.caseId).researchAssessments,
      ).filter((a) => a.claimId === claim.claimId);
      if (existing.length) continue;
      const ar = assessClaim(service, input.caseId, {
        claimId: claim.claimId,
        seed: input.assessmentSeed
          ? `${input.assessmentSeed}-${i}`
          : undefined,
      });
      assessments.push(ar);
      i += 1;
    }
  }

  if (input.scope !== false) {
    const claims = Object.values(service.getCase(input.caseId).claims).filter(
      (c) => c.disclosureId === ingest.disclosure.disclosureId,
    );
    let i = 0;
    for (const claim of claims) {
      const existing = Object.values(service.getCase(input.caseId).scopes).filter(
        (s) => s.claimId === claim.claimId,
      );
      if (existing.length) continue;
      const assessment = Object.values(
        service.getCase(input.caseId).researchAssessments,
      ).find((a) => a.claimId === claim.claimId && !a.stale);
      const sr = assessTechnicalScope(service, input.caseId, {
        claimId: claim.claimId,
        assessmentId: assessment?.assessmentId,
        seed: input.scopeSeed ? `${input.scopeSeed}-${i}` : undefined,
      });
      scopes.push(sr);
      i += 1;
    }
  }

  return {
    ingest,
    extract,
    normalized,
    assessments,
    scopes,
    evidenceVerification,
    organizationalAlertEmitted: false,
  };
}

export function resolveRepoRoot(from?: string): string {
  return path.resolve(from ?? process.cwd());
}

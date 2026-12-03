/**
 * CRI-Assurance Phase 3 kickoff / CRI-01 readiness authorization-gate lock —
 * SoT after CRI-TRANSFORM-01-B64 leaf extract (TX-P6-ASR tenth reversible leaf).
 *
 * Extracted from `cvr/phase-3-kickoff-gate.ts` (compatibility re-export retained
 * at old path). Kickoff readiness / gate-pack honesty only — does **not**
 * authorize Phase 3 product implementation, reopen holds, weaken evidence
 * isolation / identity / auth, rewrite assurance verdicts, invent ACCEPTED_RISK
 * owners, or emit `PHASE_3_AUTHORIZED`.
 */

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const PHASE3_KICKOFF_ENGINEERING_SLICE =
  "CRI-01-PHASE3-KICKOFF-READINESS" as const;

/** Kickoff readiness / gate pack — complete for this authorized slice. */
export const PHASE3_KICKOFF_READINESS_STATUS =
  "PHASE_3_KICKOFF_READINESS_COMPLETE" as const;

/** Phase 3 product implementation — still absent. */
export const PHASE3_IMPLEMENTATION_STATE = "NOT_AUTHORIZED" as const;

/**
 * CRI-01 readiness for *Phase 3 organizational-exposure authorization*.
 * CRI-01/02 research core may already exist; Phase 3 still blocked by CRI-00.
 */
export const CRI01_PHASE3_READINESS_STATE =
  "NOT_READY_FOR_PHASE3_AUTHORIZATION" as const;

export const PHASE3_KICKOFF_ENFORCEMENT_ACTION =
  "STOP_NO_IMPLEMENTATION" as const;

export const PHASE3_KICKOFF_PRODUCT_BASELINE =
  "944612e66ba69ae9fc86ec8150266f7699b35a7b" as const;

export const PHASE3_KICKOFF_SCHEMA_VERSION = "cri-srm-1.6.0" as const;

export const PHASE3_KICKOFF_CRI00_DISPOSITION =
  "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE" as const;

export const PHASE3_KICKOFF_ACCEPTED_RISK_COUNT = 0 as const;

export const PHASE3_KICKOFF_OWNER_STATE = "OWNER_UNKNOWN" as const;

/** Forbidden status string — must never appear in this pack. */
export const PHASE3_AUTHORIZED_FORBIDDEN = "PHASE_3_AUTHORIZED" as const;

export const PHASE3_KICKOFF_REJECTED_INFERENCES = [
  "eng17-conditional-accept-as-phase3-auth",
  "cri-01-02-eng15-impl-as-phase3-auth",
  "kickoff-readiness-complete-as-phase3-auth",
  "coordinator-readiness-grant-as-phase3-product-auth",
  "cri-00-org-decision-readiness-as-disposition-complete",
  "architecture-proposal-as-phase3-auth",
  "bench-gate-resolution-as-phase3-auth",
] as const;

export const PHASE3_KICKOFF_NON_CLAIMS = [
  "not_phase_3_authorized",
  "not_phase_3_implementation_started",
  "not_cri_02_05_product_authorized",
  "not_bench_03_04_workloads_authorized",
  "not_continuous_ingestion_ready",
  "not_production_scale_established",
  "not_enterprise_ready",
  "not_org_accepted_risk",
  "not_owners_invented",
  "not_cri_00_disposition_complete",
  "not_self_approved",
] as const;

/** In-repo Phase 3 capability boundaries (from Phase 2 proposal out-of-scope). */
export const PHASE3_PROPOSED_CAPABILITIES = [
  "organizational-asset-matching-applicability",
  "exposure-determination-confirmed-alerts",
  "risk-scoring-prioritization",
] as const;

export const PHASE3_EXPLICITLY_EXCLUDED = [
  "migration-execution-orchestration",
  "cri-03-crypto-diversity-product",
  "cri-04-hybrid-assurance-product",
  "cri-05-crypto-agility-product",
  "bench-03-scale-workloads",
  "bench-04-cbom-workloads",
  "continuous-research-ingestion",
  "invented-accepted-risk-owners",
] as const;

export const PHASE3_KICKOFF_PACK_DOCUMENTS = [
  "docs/cvr-01/phase-3-kickoff/README.md",
  "docs/cvr-01/phase-3-kickoff/kickoff-readiness.md",
  "docs/cvr-01/phase-3-kickoff/phase-3-boundary-proposal.md",
  "docs/cvr-01/phase-3-kickoff/authorization-request.md",
  "docs/cvr-01/phase-3-kickoff/authorization-gate-status.md",
  "docs/cvr-01/phase-3-kickoff/authorization-gate-status.json",
  "docs/cvr-01/phase-3-kickoff/cri-01-readiness-matrix.md",
] as const;

export const PHASE3_KICKOFF_EVIDENCE_PATH =
  "docs/evidence/cvr/phase-3-kickoff-gate.json" as const;

export const PHASE3_KICKOFF_CONTROLS_FILE =
  "docs/cvr-01/phase-3-kickoff/authorization-request.md" as const;

/** Product / execution trees that must remain absent under NOT_AUTHORIZED. */
export const PHASE3_EXECUTION_TREES = [
  "docs/cvr-01/phase-3",
  "cvr/exposure",
  "cvr/organizational-exposure",
] as const;

export interface Phase3KickoffGateEvidence {
  engineeringSlice: typeof PHASE3_KICKOFF_ENGINEERING_SLICE;
  kickoffReadinessStatus: typeof PHASE3_KICKOFF_READINESS_STATUS;
  phase3ImplementationState: typeof PHASE3_IMPLEMENTATION_STATE;
  cri01Phase3ReadinessState: typeof CRI01_PHASE3_READINESS_STATE;
  enforcementAction: typeof PHASE3_KICKOFF_ENFORCEMENT_ACTION;
  controlsFile: typeof PHASE3_KICKOFF_CONTROLS_FILE;
  productBaselinePreserved: typeof PHASE3_KICKOFF_PRODUCT_BASELINE;
  schemaVersion: typeof PHASE3_KICKOFF_SCHEMA_VERSION;
  cri00Disposition: typeof PHASE3_KICKOFF_CRI00_DISPOSITION;
  acceptedRiskCount: typeof PHASE3_KICKOFF_ACCEPTED_RISK_COUNT;
  ownerState: typeof PHASE3_KICKOFF_OWNER_STATE;
  proposedCapabilities: typeof PHASE3_PROPOSED_CAPABILITIES;
  explicitlyExcluded: typeof PHASE3_EXPLICITLY_EXCLUDED;
  rejectedInferences: typeof PHASE3_KICKOFF_REJECTED_INFERENCES;
  nonClaims: typeof PHASE3_KICKOFF_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof PHASE3_KICKOFF_EVIDENCE_PATH;
  approvalEvidence: null;
  implementationArtifactsCreated: false;
  executionTreesAbsent: true;
}

export function buildPhase3KickoffGateEvidence(): Phase3KickoffGateEvidence {
  return {
    engineeringSlice: PHASE3_KICKOFF_ENGINEERING_SLICE,
    kickoffReadinessStatus: PHASE3_KICKOFF_READINESS_STATUS,
    phase3ImplementationState: PHASE3_IMPLEMENTATION_STATE,
    cri01Phase3ReadinessState: CRI01_PHASE3_READINESS_STATE,
    enforcementAction: PHASE3_KICKOFF_ENFORCEMENT_ACTION,
    controlsFile: PHASE3_KICKOFF_CONTROLS_FILE,
    productBaselinePreserved: PHASE3_KICKOFF_PRODUCT_BASELINE,
    schemaVersion: PHASE3_KICKOFF_SCHEMA_VERSION,
    cri00Disposition: PHASE3_KICKOFF_CRI00_DISPOSITION,
    acceptedRiskCount: PHASE3_KICKOFF_ACCEPTED_RISK_COUNT,
    ownerState: PHASE3_KICKOFF_OWNER_STATE,
    proposedCapabilities: PHASE3_PROPOSED_CAPABILITIES,
    explicitlyExcluded: PHASE3_EXPLICITLY_EXCLUDED,
    rejectedInferences: PHASE3_KICKOFF_REJECTED_INFERENCES,
    nonClaims: PHASE3_KICKOFF_NON_CLAIMS,
    packDocuments: [...PHASE3_KICKOFF_PACK_DOCUMENTS],
    evidencePath: PHASE3_KICKOFF_EVIDENCE_PATH,
    approvalEvidence: null,
    implementationArtifactsCreated: false,
    executionTreesAbsent: true,
  };
}

/** Stable digest over canonical gate fields (excludes free-form narrative). */
export function phase3KickoffGateDigest(
  evidence: Phase3KickoffGateEvidence = buildPhase3KickoffGateEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    kickoffReadinessStatus: evidence.kickoffReadinessStatus,
    phase3ImplementationState: evidence.phase3ImplementationState,
    cri01Phase3ReadinessState: evidence.cri01Phase3ReadinessState,
    enforcementAction: evidence.enforcementAction,
    controlsFile: evidence.controlsFile,
    productBaselinePreserved: evidence.productBaselinePreserved,
    schemaVersion: evidence.schemaVersion,
    cri00Disposition: evidence.cri00Disposition,
    acceptedRiskCount: evidence.acceptedRiskCount,
    ownerState: evidence.ownerState,
    proposedCapabilities: evidence.proposedCapabilities,
    explicitlyExcluded: evidence.explicitlyExcluded,
    rejectedInferences: evidence.rejectedInferences,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
    approvalEvidence: evidence.approvalEvidence,
    implementationArtifactsCreated: evidence.implementationArtifactsCreated,
    executionTreesAbsent: evidence.executionTreesAbsent,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readPhase3KickoffEvidenceFile(
  repoRoot: string,
): Phase3KickoffGateEvidence & { digest: string } {
  const full = path.join(repoRoot, PHASE3_KICKOFF_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Phase3KickoffGateEvidence & {
    digest: string;
  };
}

export function assertPhase3KickoffEvidenceConsistent(
  repoRoot: string,
): Phase3KickoffGateEvidence & { digest: string } {
  const expected = buildPhase3KickoffGateEvidence();
  const expectedDigest = phase3KickoffGateDigest(expected);
  const onDisk = readPhase3KickoffEvidenceFile(repoRoot);

  const scalarKeys: (keyof Phase3KickoffGateEvidence)[] = [
    "engineeringSlice",
    "kickoffReadinessStatus",
    "phase3ImplementationState",
    "cri01Phase3ReadinessState",
    "enforcementAction",
    "controlsFile",
    "productBaselinePreserved",
    "schemaVersion",
    "cri00Disposition",
    "acceptedRiskCount",
    "ownerState",
    "evidencePath",
    "approvalEvidence",
    "implementationArtifactsCreated",
    "executionTreesAbsent",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `phase-3-kickoff evidence field mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  for (const arrKey of [
    "proposedCapabilities",
    "explicitlyExcluded",
    "rejectedInferences",
    "nonClaims",
    "packDocuments",
  ] as const) {
    if (JSON.stringify(onDisk[arrKey]) !== JSON.stringify(expected[arrKey])) {
      throw new Error(`phase-3-kickoff evidence ${arrKey} mismatch`);
    }
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `phase-3-kickoff evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

/** True when Phase 3 product/execution trees must not exist under NOT_AUTHORIZED. */
export function assertPhase3ExecutionTreesAbsent(repoRoot: string): void {
  for (const rel of PHASE3_EXECUTION_TREES) {
    const full = path.join(repoRoot, rel);
    if (existsSync(full)) {
      throw new Error(
        `Phase 3 execution tree unexpectedly present at ${rel} while state=${PHASE3_IMPLEMENTATION_STATE}`,
      );
    }
  }
}

/**
 * Parse human approval checkbox from authorization-request.md.
 * APPROVED must remain unchecked under this kickoff-readiness slice.
 */
export function parsePhase3ApprovalCheckbox(controlsMarkdown: string): {
  phase3Approved: boolean;
} {
  const approvedChecked = /^- \[x\] \*\*APPROVED\*\*/im.test(controlsMarkdown);
  return { phase3Approved: approvedChecked };
}

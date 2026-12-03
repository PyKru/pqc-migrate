/**
 * CRI-Assurance Phase 3 residual disposition honesty lock (N-CRCR6-01…04) —
 * SoT after CRI-TRANSFORM-01-B65 leaf extract (TX-P6-ASR eleventh reversible leaf).
 *
 * Extracted from `cvr/phase-3-residual-disposition.ts` (compatibility re-export
 * retained at old path). Residual honesty / retention lock only — does **not**
 * authorize Phase 3 product work, reopen holds, weaken evidence isolation /
 * identity / auth, rewrite assurance verdicts, invent ACCEPTED_RISK owners,
 * or emit `PHASE_3_AUTHORIZED`. Composes local `./phase-3-kickoff-gate`.
 * Historical kickoff-gate evidence remains frozen.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  CRI01_PHASE3_READINESS_STATE,
  PHASE3_IMPLEMENTATION_STATE,
  PHASE3_KICKOFF_EVIDENCE_PATH,
  PHASE3_KICKOFF_PRODUCT_BASELINE,
  PHASE3_KICKOFF_READINESS_STATUS,
  PHASE3_KICKOFF_SCHEMA_VERSION,
} from "./phase-3-kickoff-gate";

export const PHASE3_RESIDUAL_DISPOSITION_SLICE =
  "CRI-01-PHASE3-RESIDUAL-DISPOSITION-HONESTY" as const;

/** Engineering honesty package for N-CRCR6-01…04 — not Phase 3 product auth. */
export const PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS =
  "PHASE_3_RESIDUAL_DISPOSITION_HONESTY_COMPLETE" as const;

/** Soft residuals remain retained / explicitly non-authorizing. */
export const PHASE3_RESIDUAL_DISPOSITION_RETENTION_STATUS =
  "PHASE_3_KICKOFF_RESIDUALS_RETAINED" as const;

export const PHASE3_RESIDUAL_IDS = [
  "N-CRCR6-01",
  "N-CRCR6-02",
  "N-CRCR6-03",
  "N-CRCR6-04",
] as const;

export type Phase3ResidualId = (typeof PHASE3_RESIDUAL_IDS)[number];

/**
 * Per-residual engineering honesty posture.
 * Disposition is RETAINED — not remediated by inventing Phase 3 auth or product.
 */
export const PHASE3_RESIDUAL_POSTURE = {
  "N-CRCR6-01": {
    title: "positive_claim_strip_supplemental_to_table_cell_guard",
    honestyClass: "GATE_ASSERT_HIERARCHY",
    engineeringAction: "LOCK_TABLE_CELL_GUARD_AS_HARD_BOUND",
    productRemediation: false,
    disposition: "RETAIN",
  },
  "N-CRCR6-02": {
    title: "cvr01_readme_phase2_header_refresh_accurate",
    honestyClass: "INDEX_ACCURACY_NOTE",
    engineeringAction: "RETAIN_PHASE2_HEADER_REFRESH_AS_NON_PRODUCT",
    productRemediation: false,
    disposition: "RETAIN",
  },
  "N-CRCR6-03": {
    title: "boundary_proposal_status_skimmable_not_authorization",
    honestyClass: "PROPOSAL_STATUS_CLARITY",
    engineeringAction: "LOCK_PROPOSAL_STATUS_COSTATED_WITH_NOT_AUTHORIZED",
    productRemediation: false,
    disposition: "RETAIN_WITH_CLARITY",
  },
  "N-CRCR6-04": {
    title: "origin_ci_empty_local_suites_only",
    honestyClass: "CI_OBSERVATION",
    engineeringAction: "NO_CI_GREEN_CLAIM_FROM_KICKOFF_SLICE",
    productRemediation: false,
    disposition: "RETAIN",
  },
} as const;

/** Frozen kickoff-gate pin (do not rewrite historical evidence). */
export const PHASE3_RESIDUAL_PINNED_KICKOFF = {
  kickoffReadinessStatus: PHASE3_KICKOFF_READINESS_STATUS,
  phase3ImplementationState: PHASE3_IMPLEMENTATION_STATE,
  cri01Phase3ReadinessState: CRI01_PHASE3_READINESS_STATE,
  productBaseline: PHASE3_KICKOFF_PRODUCT_BASELINE,
  schemaVersion: PHASE3_KICKOFF_SCHEMA_VERSION,
  evidencePath: PHASE3_KICKOFF_EVIDENCE_PATH,
  evidenceDigest:
    "fb6148a25b86d23bc562dedc6fd25d2ba4d2d8bb4ba5aae017a71cf73929f45f",
} as const;

/**
 * Boundary-proposal status string is proposal-only.
 * Must always be co-stated with Phase 3 `NOT_AUTHORIZED`.
 */
export const PHASE3_BOUNDARY_PROPOSAL_STATUS =
  "PHASE_3_BOUNDARY_PROPOSAL_READY_FOR_AUTHORIZATION" as const;

export const PHASE3_RESIDUAL_NON_CLAIMS = [
  "not_phase_3_authorized",
  "not_phase_3_implementation_started",
  "not_kickoff_residuals_product_closed",
  "not_n_crcr7_bench_ingest_overlap",
  "not_cri_00_disposition_complete",
  "not_org_accepted_risk",
  "not_owners_invented",
  "not_rewrite_of_phase3_kickoff_gate_digest",
  "not_ci_green_claimed_from_local_suites",
  "not_independent_review_self_approval",
  "not_self_approved",
] as const;

export const PHASE3_RESIDUAL_PACK_DOCUMENTS = [
  "docs/cvr-01/phase-3-kickoff/README.md",
  "docs/cvr-01/phase-3-kickoff/kickoff-readiness.md",
  "docs/cvr-01/phase-3-kickoff/phase-3-boundary-proposal.md",
  "docs/cvr-01/phase-3-kickoff/residual-disposition-honesty.md",
  "docs/cvr-01/phase-3-kickoff/authorization-request.md",
  "docs/cvr-01/phase-3-kickoff/authorization-gate-status.md",
  "docs/cvr-01/phase-3-kickoff/authorization-gate-status.json",
  "docs/cvr-01/phase-3-kickoff/cri-01-readiness-matrix.md",
] as const;

export const PHASE3_RESIDUAL_EVIDENCE_PATH =
  "docs/evidence/cvr/phase-3-residual-disposition.json" as const;

export interface Phase3ResidualDispositionEvidence {
  engineeringSlice: typeof PHASE3_RESIDUAL_DISPOSITION_SLICE;
  honestyStatus: typeof PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS;
  retentionStatus: typeof PHASE3_RESIDUAL_DISPOSITION_RETENTION_STATUS;
  residualIds: typeof PHASE3_RESIDUAL_IDS;
  residualPosture: typeof PHASE3_RESIDUAL_POSTURE;
  boundaryProposalStatus: typeof PHASE3_BOUNDARY_PROPOSAL_STATUS;
  pinnedKickoff: typeof PHASE3_RESIDUAL_PINNED_KICKOFF;
  phase3ImplementationState: typeof PHASE3_IMPLEMENTATION_STATE;
  acceptedRiskCount: 0;
  ownerState: "OWNER_UNKNOWN";
  productRemediationCount: 0;
  nonClaims: typeof PHASE3_RESIDUAL_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof PHASE3_RESIDUAL_EVIDENCE_PATH;
}

export function buildPhase3ResidualDispositionEvidence(): Phase3ResidualDispositionEvidence {
  return {
    engineeringSlice: PHASE3_RESIDUAL_DISPOSITION_SLICE,
    honestyStatus: PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS,
    retentionStatus: PHASE3_RESIDUAL_DISPOSITION_RETENTION_STATUS,
    residualIds: [...PHASE3_RESIDUAL_IDS] as unknown as typeof PHASE3_RESIDUAL_IDS,
    residualPosture: PHASE3_RESIDUAL_POSTURE,
    boundaryProposalStatus: PHASE3_BOUNDARY_PROPOSAL_STATUS,
    pinnedKickoff: PHASE3_RESIDUAL_PINNED_KICKOFF,
    phase3ImplementationState: PHASE3_IMPLEMENTATION_STATE,
    acceptedRiskCount: 0,
    ownerState: "OWNER_UNKNOWN",
    productRemediationCount: 0,
    nonClaims: PHASE3_RESIDUAL_NON_CLAIMS,
    packDocuments: [...PHASE3_RESIDUAL_PACK_DOCUMENTS],
    evidencePath: PHASE3_RESIDUAL_EVIDENCE_PATH,
  };
}

export function phase3ResidualDispositionDigest(
  evidence: Phase3ResidualDispositionEvidence = buildPhase3ResidualDispositionEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    honestyStatus: evidence.honestyStatus,
    retentionStatus: evidence.retentionStatus,
    residualIds: evidence.residualIds,
    residualPosture: evidence.residualPosture,
    boundaryProposalStatus: evidence.boundaryProposalStatus,
    pinnedKickoff: evidence.pinnedKickoff,
    phase3ImplementationState: evidence.phase3ImplementationState,
    acceptedRiskCount: evidence.acceptedRiskCount,
    ownerState: evidence.ownerState,
    productRemediationCount: evidence.productRemediationCount,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readPhase3ResidualDispositionEvidenceFile(
  repoRoot: string,
): Phase3ResidualDispositionEvidence & { digest: string } {
  const full = path.join(repoRoot, PHASE3_RESIDUAL_EVIDENCE_PATH);
  return JSON.parse(
    readFileSync(full, "utf8"),
  ) as Phase3ResidualDispositionEvidence & { digest: string };
}

export function assertPhase3ResidualDispositionEvidenceConsistent(
  repoRoot: string,
): Phase3ResidualDispositionEvidence & { digest: string } {
  const expected = buildPhase3ResidualDispositionEvidence();
  const expectedDigest = phase3ResidualDispositionDigest(expected);
  const onDisk = readPhase3ResidualDispositionEvidenceFile(repoRoot);

  const scalarKeys: (keyof Phase3ResidualDispositionEvidence)[] = [
    "engineeringSlice",
    "honestyStatus",
    "retentionStatus",
    "boundaryProposalStatus",
    "phase3ImplementationState",
    "acceptedRiskCount",
    "ownerState",
    "productRemediationCount",
    "evidencePath",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `phase-3-residual evidence mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  for (const key of [
    "residualIds",
    "residualPosture",
    "pinnedKickoff",
    "nonClaims",
    "packDocuments",
  ] as const) {
    if (JSON.stringify(onDisk[key]) !== JSON.stringify(expected[key])) {
      throw new Error(`phase-3-residual evidence mismatch: ${key}`);
    }
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `phase-3-residual digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

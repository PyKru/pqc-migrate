/**
 * CRI-RI CRI-00 organizational disposition scaffolding honesty lock — SoT after
 * CRI-TRANSFORM-01-B29 leaf extract.
 *
 * Extracted from `cri/cri-00-org-disposition-scaffolding.ts` (compatibility
 * re-export retained at old path). Advances disposition *scaffolding* only.
 * Does **not** invent owners, record ACCEPTED_RISK, or mark organizational
 * residual disposition complete. Sibling dependency:
 * `./cri-00-residual-disposition` (B28 leaf). Holds unchanged.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  CRI_00_ENGINEERING_DISPOSITION_STATUS,
  CRI_00_EVIDENCE_PATH,
  CRI_00_FINDING_IDS,
  CRI_00_INDEPENDENT_REVIEW_TIP,
  CRI_00_INDEPENDENT_VERDICT,
  CRI_00_RESIDUAL_DISPOSITION_STATUS,
  CRI_00_TRACKING_STATUS,
  type Cri00FindingId,
  cri00ResidualDispositionDigest,
} from "./cri-00-residual-disposition";

export const CRI_00_ORG_DISP_ENGINEERING_SLICE =
  "CRI-00-ORG-DISP" as const;

/** Scaffolding honesty complete — not org disposition complete. */
export const CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS =
  "CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE" as const;

/** Highest evidenced RPQM-77 / external handoff lifecycle state. */
export const CRI_00_HANDOFF_LIFECYCLE_HIGHEST_EVIDENCED =
  "PACKAGE_AUTHORED" as const;

/** Current submission posture (must not invent SUBMITTED/DELIVERED). */
export const CRI_00_HANDOFF_SUBMISSION_STATUS =
  "SUBMISSION_UNVERIFIED" as const;

/** Decision-intake schema fields org authority must supply per finding. */
export const CRI_00_ORG_AUTHORITY_DECISION_FILL_FIELDS = [
  "findingId",
  "respondingIndividual",
  "verifiedOrganizationalRole",
  "authorityBasis",
  "exactDecision",
  "decisionScope",
  "rationale",
  "conditions",
  "effectiveDate",
  "reassessmentTriggers",
  "evidenceReference",
] as const;

/** Owner-appointment fields org authority must supply for A1–A5. */
export const CRI_00_ORG_AUTHORITY_OWNER_FILL_FIELDS = [
  "assignmentId",
  "timestamp",
  "findingsCovered",
  "individualOrCommittee",
  "a1ToA5ScopesAccepted",
  "mandateEvidence",
] as const;

/** Receipt-acknowledgment fields required before HUMAN_ACKNOWLEDGED. */
export const CRI_00_ORG_AUTHORITY_ACK_FILL_FIELDS = [
  "ackId",
  "timestamp",
  "individual",
  "roleVerified",
  "authorityBasis",
  "packageReferenced",
  "evidence",
] as const;

/** Transmission evidence fields required to leave SUBMISSION_UNVERIFIED. */
export const CRI_00_ORG_AUTHORITY_TRANSMISSION_FILL_FIELDS = [
  "authorizedChannelRecord",
  "intendedRecipientRole",
  "packagePathsOrCommitsNamed",
  "durableDeliveryReceipt",
] as const;

export type Cri00OrgAuthorityFillBucket =
  | "transmission"
  | "acknowledgment"
  | "ownerAssignment"
  | "perFindingDecision";

/**
 * Verified handoff posture — only states with in-repo evidence.
 * Boolean gates remain false until org supplies matching fill fields.
 */
export const CRI_00_VERIFIED_HANDOFF = {
  packageAuthored: true,
  submissionStatus: CRI_00_HANDOFF_SUBMISSION_STATUS,
  lifecycleHighestEvidenced: CRI_00_HANDOFF_LIFECYCLE_HIGHEST_EVIDENCED,
  submittedEvidenced: false,
  deliveredEvidenced: false,
  humanAcknowledgedEvidenced: false,
  ownerAssignedEvidenced: false,
  decisionReceivedEvidenced: false,
  acknowledgmentsRecorded: 0,
  ownerAssignmentsRecorded: 0,
  decisionsReceivedCount: 0,
  trackerAppointmentRouteOnly: true,
  silenceIsNotAcceptedRisk: true,
} as const;

/** Empty intake placeholders — org authority must fill; engineering must not. */
export function buildCri00OrgAuthorityMustFill(): {
  findings: typeof CRI_00_FINDING_IDS;
  perFindingDecisionFields: typeof CRI_00_ORG_AUTHORITY_DECISION_FILL_FIELDS;
  ownerAssignmentFields: typeof CRI_00_ORG_AUTHORITY_OWNER_FILL_FIELDS;
  acknowledgmentFields: typeof CRI_00_ORG_AUTHORITY_ACK_FILL_FIELDS;
  transmissionFields: typeof CRI_00_ORG_AUTHORITY_TRANSMISSION_FILL_FIELDS;
  openFindingPlaceholders: Record<
    Cri00FindingId,
    {
      status: "OPEN_AWAITING_ORG_AUTHORITY";
      ownerState: "OWNER_UNKNOWN";
      decisionStatus: "PENDING_AUTHORITY";
      exactDecision: null;
      acceptedRisk: false;
      filledByEngineering: false;
    }
  >;
} {
  const openFindingPlaceholders = Object.fromEntries(
    CRI_00_FINDING_IDS.map((id) => [
      id,
      {
        status: "OPEN_AWAITING_ORG_AUTHORITY" as const,
        ownerState: "OWNER_UNKNOWN" as const,
        decisionStatus: "PENDING_AUTHORITY" as const,
        exactDecision: null,
        acceptedRisk: false,
        filledByEngineering: false,
      },
    ]),
  ) as Record<
    Cri00FindingId,
    {
      status: "OPEN_AWAITING_ORG_AUTHORITY";
      ownerState: "OWNER_UNKNOWN";
      decisionStatus: "PENDING_AUTHORITY";
      exactDecision: null;
      acceptedRisk: false;
      filledByEngineering: false;
    }
  >;

  return {
    findings: CRI_00_FINDING_IDS,
    perFindingDecisionFields: CRI_00_ORG_AUTHORITY_DECISION_FILL_FIELDS,
    ownerAssignmentFields: CRI_00_ORG_AUTHORITY_OWNER_FILL_FIELDS,
    acknowledgmentFields: CRI_00_ORG_AUTHORITY_ACK_FILL_FIELDS,
    transmissionFields: CRI_00_ORG_AUTHORITY_TRANSMISSION_FILL_FIELDS,
    openFindingPlaceholders,
  };
}

export const CRI_00_ORG_DISP_NON_CLAIMS = [
  "not_organizational_disposition_complete",
  "not_accepted_risk",
  "not_owners_invented",
  "not_owners_verified",
  "not_handoff_submitted_invented",
  "not_human_acknowledged_invented",
  "not_phase_3_authorized_by_scaffolding",
  "not_cri_01_05_capability_authorized_by_scaffolding",
  "not_rewrite_of_ff9682c_verdict",
  "not_rewrite_of_engineering_honesty_digest",
  "not_self_approved",
] as const;

export const CRI_00_ORG_DISP_PACK_DOCUMENTS = [
  "docs/cvr-01/cri-00/org-disposition-scaffolding.md",
  "docs/cvr-01/cri-00/external-handoff-record.md",
  "docs/cvr-01/cri-00/decision-intake-register.md",
  "docs/cvr-01/cri-00/organizational-decision-readiness.md",
  "docs/cvr-01/cri-00/residual-risk-disposition.md",
  "docs/cvr-01/cri-00/decision-authority-matrix.md",
  "docs/cvr-01/cri-00/executive-decision-sheet.md",
  "docs/cvr-01/cri-00/rpqm-77-escalation-package.md",
] as const;

export const CRI_00_ORG_DISP_EVIDENCE_PATH =
  "docs/evidence/cri/cri-00-org-disposition-scaffolding.json" as const;

export interface Cri00OrgDispositionScaffoldingEvidence {
  engineeringSlice: typeof CRI_00_ORG_DISP_ENGINEERING_SLICE;
  scaffoldingStatus: typeof CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS;
  residualDispositionStatus: typeof CRI_00_RESIDUAL_DISPOSITION_STATUS;
  engineeringHonestyStatus: typeof CRI_00_ENGINEERING_DISPOSITION_STATUS;
  trackingStatus: typeof CRI_00_TRACKING_STATUS;
  independentReviewTip: typeof CRI_00_INDEPENDENT_REVIEW_TIP;
  independentVerdict: typeof CRI_00_INDEPENDENT_VERDICT;
  pinnedEngineeringHonesty: {
    evidencePath: typeof CRI_00_EVIDENCE_PATH;
    digest: string;
  };
  verifiedHandoff: typeof CRI_00_VERIFIED_HANDOFF;
  orgAuthorityMustFill: ReturnType<typeof buildCri00OrgAuthorityMustFill>;
  acceptedRiskCount: 0;
  ownerVerifiedCount: 0;
  nonClaims: typeof CRI_00_ORG_DISP_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof CRI_00_ORG_DISP_EVIDENCE_PATH;
}

export function buildCri00OrgDispositionScaffoldingEvidence(): Cri00OrgDispositionScaffoldingEvidence {
  return {
    engineeringSlice: CRI_00_ORG_DISP_ENGINEERING_SLICE,
    scaffoldingStatus: CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS,
    residualDispositionStatus: CRI_00_RESIDUAL_DISPOSITION_STATUS,
    engineeringHonestyStatus: CRI_00_ENGINEERING_DISPOSITION_STATUS,
    trackingStatus: CRI_00_TRACKING_STATUS,
    independentReviewTip: CRI_00_INDEPENDENT_REVIEW_TIP,
    independentVerdict: CRI_00_INDEPENDENT_VERDICT,
    pinnedEngineeringHonesty: {
      evidencePath: CRI_00_EVIDENCE_PATH,
      digest: cri00ResidualDispositionDigest(),
    },
    verifiedHandoff: CRI_00_VERIFIED_HANDOFF,
    orgAuthorityMustFill: buildCri00OrgAuthorityMustFill(),
    acceptedRiskCount: 0,
    ownerVerifiedCount: 0,
    nonClaims: CRI_00_ORG_DISP_NON_CLAIMS,
    packDocuments: [...CRI_00_ORG_DISP_PACK_DOCUMENTS],
    evidencePath: CRI_00_ORG_DISP_EVIDENCE_PATH,
  };
}

export function cri00OrgDispositionScaffoldingDigest(
  evidence: Cri00OrgDispositionScaffoldingEvidence = buildCri00OrgDispositionScaffoldingEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    scaffoldingStatus: evidence.scaffoldingStatus,
    residualDispositionStatus: evidence.residualDispositionStatus,
    engineeringHonestyStatus: evidence.engineeringHonestyStatus,
    trackingStatus: evidence.trackingStatus,
    independentReviewTip: evidence.independentReviewTip,
    independentVerdict: evidence.independentVerdict,
    pinnedEngineeringHonesty: evidence.pinnedEngineeringHonesty,
    verifiedHandoff: evidence.verifiedHandoff,
    orgAuthorityMustFill: evidence.orgAuthorityMustFill,
    acceptedRiskCount: evidence.acceptedRiskCount,
    ownerVerifiedCount: evidence.ownerVerifiedCount,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readCri00OrgDispositionScaffoldingEvidenceFile(
  repoRoot: string,
): Cri00OrgDispositionScaffoldingEvidence & { digest: string } {
  const full = path.join(repoRoot, CRI_00_ORG_DISP_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Cri00OrgDispositionScaffoldingEvidence & {
    digest: string;
  };
}

export function assertCri00OrgDispositionScaffoldingEvidenceConsistent(
  repoRoot: string,
): Cri00OrgDispositionScaffoldingEvidence & { digest: string } {
  const expected = buildCri00OrgDispositionScaffoldingEvidence();
  const expectedDigest = cri00OrgDispositionScaffoldingDigest(expected);
  const onDisk = readCri00OrgDispositionScaffoldingEvidenceFile(repoRoot);

  const scalarKeys: (keyof Cri00OrgDispositionScaffoldingEvidence)[] = [
    "engineeringSlice",
    "scaffoldingStatus",
    "residualDispositionStatus",
    "engineeringHonestyStatus",
    "trackingStatus",
    "independentReviewTip",
    "independentVerdict",
    "acceptedRiskCount",
    "ownerVerifiedCount",
    "evidencePath",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `cri-00 org-disp scaffolding mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  if (
    JSON.stringify(onDisk.pinnedEngineeringHonesty) !==
    JSON.stringify(expected.pinnedEngineeringHonesty)
  ) {
    throw new Error("cri-00 org-disp pinnedEngineeringHonesty mismatch");
  }
  if (
    JSON.stringify(onDisk.verifiedHandoff) !==
    JSON.stringify(expected.verifiedHandoff)
  ) {
    throw new Error("cri-00 org-disp verifiedHandoff mismatch");
  }
  if (
    JSON.stringify(onDisk.orgAuthorityMustFill) !==
    JSON.stringify(expected.orgAuthorityMustFill)
  ) {
    throw new Error("cri-00 org-disp orgAuthorityMustFill mismatch");
  }
  if (JSON.stringify(onDisk.nonClaims) !== JSON.stringify(expected.nonClaims)) {
    throw new Error("cri-00 org-disp nonClaims mismatch");
  }
  if (
    JSON.stringify(onDisk.packDocuments) !==
    JSON.stringify(expected.packDocuments)
  ) {
    throw new Error("cri-00 org-disp packDocuments mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `cri-00 org-disp digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

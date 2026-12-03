/**
 * CRI-RI CRI-00 residual-risk disposition honesty lock — SoT after
 * CRI-TRANSFORM-01-B28 leaf extract.
 *
 * Extracted from `cri/cri-00-residual-disposition.ts` (compatibility re-export
 * retained at old path). Completes the *engineering* disposition-honesty
 * package only. Does **not** fabricate owner decisions, risk acceptances, or
 * mark organizational disposition complete. CRI-00 remains EXTERNAL_HOLD.
 * Holds unchanged.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

/** Independent Phase-2 trust-boundary review tip (preserved; not rewritten). */
export const CRI_00_INDEPENDENT_REVIEW_TIP =
  "ff9682c" as const;

export const CRI_00_INDEPENDENT_VERDICT =
  "PHASE_2_TRUST_BOUNDARY_VERIFIED_WITH_LIMITATIONS" as const;

/** Organizational residual disposition — still incomplete without A1–A5 owners. */
export const CRI_00_RESIDUAL_DISPOSITION_STATUS =
  "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE" as const;

/** Engineering honesty package status for this authorized slice. */
export const CRI_00_ENGINEERING_DISPOSITION_STATUS =
  "CRI_00_ENGINEERING_DISPOSITION_HONESTY_COMPLETE" as const;

export const CRI_00_TRACKING_STATUS =
  "CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION" as const;

export const CRI_00_ENGINEERING_SLICE = "CRI-00-RESIDUAL-DISPOSITION" as const;

export const CRI_00_FINDING_IDS = [
  "F-TB-IR-01",
  "F-TB-IR-02",
  "F-TB-IR-03",
  "F-TB-IR-04",
  "F-TB-IR-05",
  "F-TB-IR-06",
  "F-TB-IR-07",
  "F-TB-IR-08",
] as const;

export type Cri00FindingId = (typeof CRI_00_FINDING_IDS)[number];

/** Per-finding engineering honesty posture (not owner ACCEPTED_RISK). */
export const CRI_00_FINDING_ENGINEERING_POSTURE = {
  "F-TB-IR-01": {
    decisionStatus: "PENDING_AUTHORITY",
    ownerState: "OWNER_UNKNOWN",
    engineeringAction: "REMEDIATE_REQUIRE_FAIL_CLOSED",
    interimRestriction: "IR-INT-02",
  },
  "F-TB-IR-02": {
    decisionStatus: "PENDING_AUTHORITY",
    ownerState: "OWNER_UNKNOWN",
    engineeringAction: "RESTRICT_TOKEN_CUSTODY_VISIBLE",
    interimRestriction: null,
  },
  "F-TB-IR-03": {
    decisionStatus: "PENDING_AUTHORITY",
    ownerState: "OWNER_UNKNOWN",
    engineeringAction: "KEEP_TCB_VISIBLE",
    interimRestriction: null,
  },
  "F-TB-IR-04": {
    decisionStatus: "PENDING_AUTHORITY",
    ownerState: "OWNER_UNKNOWN",
    engineeringAction: "GATE_INTEGRITY_VERIFIED_WITHOUT_BROKER",
    interimRestriction: "IR-INT-01",
  },
  "F-TB-IR-05": {
    decisionStatus: "PENDING_AUTHORITY",
    ownerState: "OWNER_UNKNOWN",
    engineeringAction: "REFUSE_TEST_HELPERS_IN_PRODUCTION",
    interimRestriction: "IR-INT-03",
  },
  "F-TB-IR-06": {
    decisionStatus: "PENDING_AUTHORITY",
    ownerState: "OWNER_UNKNOWN",
    engineeringAction: "KEEP_SOFTWARE_KEY_LIMITATION_VISIBLE",
    interimRestriction: null,
  },
  "F-TB-IR-07": {
    decisionStatus: "PENDING_AUTHORITY",
    ownerState: "OWNER_UNKNOWN",
    engineeringAction: "RESTRICT_PLATFORM_CLAIMS_LINUX",
    interimRestriction: null,
  },
  "F-TB-IR-08": {
    decisionStatus: "PENDING_AUTHORITY",
    ownerState: "OWNER_UNKNOWN",
    engineeringAction: "DEFER_COMPLETENESS_CLAIMS",
    interimRestriction: null,
  },
} as const;

export const CRI_00_INTERIM_RESTRICTIONS = {
  "IR-INT-01": {
    finding: "F-TB-IR-04",
    enforcementClass: "PARTIALLY_TECHNICALLY_ENFORCED",
    honestyNote:
      "INTEGRITY_VERIFIED elevation requires live broker-verified custody receipt (N-CRCR7-A1) or CRI_IR_INT_01_LAB_OVERRIDE=1; structured markers alone are insufficient; NODE_ENV=test is not an automatic override; A1 cryptographic custody still not complete",
    productionVerified: false,
  },
  "IR-INT-02": {
    finding: "F-TB-IR-01",
    enforcementClass: "PARTIALLY_TECHNICALLY_ENFORCED",
    honestyNote:
      "CVR_BROKER_REQUIRE=1 fails closed on sync ingest; SOCK+token still required for broker API",
    productionVerified: false,
  },
  "IR-INT-03": {
    finding: "F-TB-IR-05",
    enforcementClass: "PARTIALLY_TECHNICALLY_ENFORCED",
    honestyNote:
      "Test identity helpers refuse when NODE_ENV=production even if CVR_IDENTITY_TEST_MODE=1",
    productionVerified: false,
  },
} as const;

export const CRI_00_NON_CLAIMS = [
  "not_organizational_disposition_complete",
  "not_accepted_risk",
  "not_owners_verified",
  "not_phase_3_authorized",
  "not_cri_01_05_capability_authorized",
  "not_bench_03_04_authorized",
  "not_production_verified_restrictions",
  "not_rewrite_of_ff9682c_verdict",
  "not_self_approved",
] as const;

export const CRI_00_PACK_DOCUMENTS = [
  "docs/cvr-01/cri-00/residual-risk-disposition.md",
  "docs/cvr-01/cri-00/decision-dossiers.md",
  "docs/cvr-01/cri-00/decision-authority-matrix.md",
  "docs/cvr-01/cri-00/decision-execution-register.md",
  "docs/cvr-01/cri-00/approval-readiness.md",
  "docs/cvr-01/cri-00/interim-restriction-assurance.md",
  "docs/cvr-01/cri-00/interim-restriction-enforcement-assessment.md",
  "docs/cvr-01/cri-00/executive-decision-sheet.md",
  "docs/cvr-01/cri-00/organizational-decision-readiness.md",
  "docs/cvr-01/cri-00/engineering-disposition-honesty.md",
] as const;

export const CRI_00_EVIDENCE_PATH =
  "docs/evidence/cri/cri-00-residual-disposition.json" as const;

export interface Cri00ResidualDispositionEvidence {
  engineeringSlice: typeof CRI_00_ENGINEERING_SLICE;
  engineeringStatus: typeof CRI_00_ENGINEERING_DISPOSITION_STATUS;
  residualDispositionStatus: typeof CRI_00_RESIDUAL_DISPOSITION_STATUS;
  trackingStatus: typeof CRI_00_TRACKING_STATUS;
  independentReviewTip: typeof CRI_00_INDEPENDENT_REVIEW_TIP;
  independentVerdict: typeof CRI_00_INDEPENDENT_VERDICT;
  acceptedRiskCount: 0;
  ownerVerifiedCount: 0;
  findingsPendingAuthority: typeof CRI_00_FINDING_IDS;
  findingEngineeringPosture: typeof CRI_00_FINDING_ENGINEERING_POSTURE;
  interimRestrictions: typeof CRI_00_INTERIM_RESTRICTIONS;
  nonClaims: typeof CRI_00_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: string;
}

export function buildCri00ResidualDispositionEvidence(): Cri00ResidualDispositionEvidence {
  return {
    engineeringSlice: CRI_00_ENGINEERING_SLICE,
    engineeringStatus: CRI_00_ENGINEERING_DISPOSITION_STATUS,
    residualDispositionStatus: CRI_00_RESIDUAL_DISPOSITION_STATUS,
    trackingStatus: CRI_00_TRACKING_STATUS,
    independentReviewTip: CRI_00_INDEPENDENT_REVIEW_TIP,
    independentVerdict: CRI_00_INDEPENDENT_VERDICT,
    acceptedRiskCount: 0,
    ownerVerifiedCount: 0,
    findingsPendingAuthority: [...CRI_00_FINDING_IDS] as unknown as typeof CRI_00_FINDING_IDS,
    findingEngineeringPosture: CRI_00_FINDING_ENGINEERING_POSTURE,
    interimRestrictions: CRI_00_INTERIM_RESTRICTIONS,
    nonClaims: CRI_00_NON_CLAIMS,
    packDocuments: [...CRI_00_PACK_DOCUMENTS],
    evidencePath: CRI_00_EVIDENCE_PATH,
  };
}

export function cri00ResidualDispositionDigest(
  evidence: Cri00ResidualDispositionEvidence = buildCri00ResidualDispositionEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    engineeringStatus: evidence.engineeringStatus,
    residualDispositionStatus: evidence.residualDispositionStatus,
    trackingStatus: evidence.trackingStatus,
    independentReviewTip: evidence.independentReviewTip,
    independentVerdict: evidence.independentVerdict,
    acceptedRiskCount: evidence.acceptedRiskCount,
    ownerVerifiedCount: evidence.ownerVerifiedCount,
    findingsPendingAuthority: evidence.findingsPendingAuthority,
    findingEngineeringPosture: evidence.findingEngineeringPosture,
    interimRestrictions: evidence.interimRestrictions,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readCri00DispositionEvidenceFile(
  repoRoot: string,
): Cri00ResidualDispositionEvidence & { digest: string } {
  const full = path.join(repoRoot, CRI_00_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Cri00ResidualDispositionEvidence & {
    digest: string;
  };
}

export function assertCri00DispositionEvidenceConsistent(
  repoRoot: string,
): Cri00ResidualDispositionEvidence & { digest: string } {
  const expected = buildCri00ResidualDispositionEvidence();
  const expectedDigest = cri00ResidualDispositionDigest(expected);
  const onDisk = readCri00DispositionEvidenceFile(repoRoot);

  const scalarKeys: (keyof Cri00ResidualDispositionEvidence)[] = [
    "engineeringSlice",
    "engineeringStatus",
    "residualDispositionStatus",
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
        `cri-00 disposition evidence mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  if (
    JSON.stringify(onDisk.findingsPendingAuthority) !==
    JSON.stringify(expected.findingsPendingAuthority)
  ) {
    throw new Error("cri-00 disposition findingsPendingAuthority mismatch");
  }
  if (
    JSON.stringify(onDisk.findingEngineeringPosture) !==
    JSON.stringify(expected.findingEngineeringPosture)
  ) {
    throw new Error("cri-00 disposition findingEngineeringPosture mismatch");
  }
  if (
    JSON.stringify(onDisk.interimRestrictions) !==
    JSON.stringify(expected.interimRestrictions)
  ) {
    throw new Error("cri-00 disposition interimRestrictions mismatch");
  }
  if (JSON.stringify(onDisk.nonClaims) !== JSON.stringify(expected.nonClaims)) {
    throw new Error("cri-00 disposition nonClaims mismatch");
  }
  if (
    JSON.stringify(onDisk.packDocuments) !==
    JSON.stringify(expected.packDocuments)
  ) {
    throw new Error("cri-00 disposition packDocuments mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `cri-00 disposition digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

/**
 * CVR-01 Phase 3 product authorization lock.
 *
 * Records `PHASE_3_AUTHORIZED` from the explicit ENG-ORCH-01 / user grant for
 * the constrained Phase 3 product slice (organizational asset matching,
 * exposure determination, risk prioritization) under existing CRI architecture.
 *
 * Historical kickoff-gate + residual-disposition evidence remain frozen and
 * continue to describe the pre-authorization posture. This module is the
 * superseding product-authorization SoT.
 *
 * Honesty retained:
 * - CRI-00 org disposition remains EXTERNAL_HOLD / INCOMPLETE while owners unknown
 * - ACCEPTED_RISK count remains 0 (do not invent owners)
 * - Integrity-trusted org-authoritative CONFIRMED alerts remain gated
 * - NOT self-approved — Independent Reviewer required
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  CRI01_PHASE3_READINESS_STATE,
  PHASE3_KICKOFF_CRI00_DISPOSITION,
  PHASE3_KICKOFF_EVIDENCE_PATH,
  PHASE3_KICKOFF_OWNER_STATE,
  PHASE3_KICKOFF_PRODUCT_BASELINE,
  PHASE3_KICKOFF_READINESS_STATUS,
  PHASE3_KICKOFF_SCHEMA_VERSION,
  PHASE3_PROPOSED_CAPABILITIES,
  PHASE3_EXPLICITLY_EXCLUDED,
  parsePhase3ApprovalCheckbox,
} from "./phase-3-kickoff-gate";
import {
  PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS,
  PHASE3_RESIDUAL_PINNED_KICKOFF,
} from "./phase-3-residual-disposition";

export const PHASE3_PRODUCT_ENGINEERING_SLICE = "CVR-01-PHASE3-IMPL" as const;

/** Explicit product authorization status from user grant. */
export const PHASE3_AUTHORIZATION_STATUS = "PHASE_3_AUTHORIZED" as const;

export const PHASE3_IMPLEMENTATION_STATUS =
  "PHASE_3_IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION" as const;

/**
 * Authorized trust class under CRI-00 EXTERNAL_HOLD.
 * Integrity-trusted org-authoritative conclusions remain blocked.
 */
export const PHASE3_AUTHORIZED_TRUST_CLASS =
  "LAB_SYNTHETIC_EXPLICITLY_UNTRUSTED" as const;

export const PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE =
  "BLOCKED_BY_CRI_00_EXTERNAL_HOLD" as const;

export const PHASE3_CRI00_DISPOSITION = PHASE3_KICKOFF_CRI00_DISPOSITION;

export const PHASE3_CRI00_TRACKING = "EXTERNAL_HOLD" as const;

export const PHASE3_ACCEPTED_RISK_COUNT = 0 as const;

export const PHASE3_OWNER_STATE = PHASE3_KICKOFF_OWNER_STATE;

/** CRI-01 integrity-trusted readiness remains not ready; lab class is authorized. */
export const PHASE3_CRI01_INTEGRITY_TRUSTED_READINESS =
  CRI01_PHASE3_READINESS_STATE;

export const PHASE3_GRANT_SOURCE =
  "ENG-ORCH-01 explicit user grant PHASE3-IMPL (CRCR-25)" as const;

export const PHASE3_GRANT_RECORDED_AT = "2026-12-02" as const;

export const PHASE3_CONTROLS_FILE =
  "docs/cvr-01/phase-3-kickoff/authorization-request.md" as const;

export const PHASE3_EXECUTION_TREES_REQUIRED = [
  "docs/cvr-01/phase-3",
  "cvr/exposure",
  "cvr/organizational-exposure",
] as const;

export const PHASE3_AUTH_PACK_DOCUMENTS = [
  "docs/cvr-01/phase-3/README.md",
  "docs/cvr-01/phase-3/authorization-record.md",
  "docs/cvr-01/phase-3/implementation-report.md",
  "docs/cvr-01/phase-3/architecture.md",
  "docs/cvr-01/phase-3/limitations.md",
  "docs/cvr-01/phase-3/independent-review-handoff.md",
] as const;

export const PHASE3_AUTH_EVIDENCE_PATH =
  "docs/evidence/cvr/phase-3-authorization.json" as const;

export const PHASE3_AUTH_NON_CLAIMS = [
  "not_cri_00_disposition_complete",
  "not_org_accepted_risk",
  "not_owners_invented",
  "not_integrity_trusted_org_authoritative_confirmed",
  "not_cri_03_04_05_product_authorized",
  "not_bench_03_04_workloads_authorized",
  "not_continuous_ingestion_ready",
  "not_production_scale_established",
  "not_enterprise_ready",
  "not_migration_execution",
  "not_auto_production_cert_replace",
  "not_rewrite_of_phase3_kickoff_gate_digest",
  "not_self_approved",
] as const;

export const PHASE3_AUTH_REJECTED_INFERENCES = [
  "phase3-auth-as-cri-00-disposition-complete",
  "phase3-auth-as-owners-invented",
  "phase3-auth-as-accepted-risk",
  "phase3-lab-confirmed-as-org-authoritative",
  "phase3-auth-as-cri-03-05",
  "phase3-auth-as-bench-03-04",
  "phase3-auth-as-continuous-ingest-or-scale",
  "phase3-impl-as-independent-verification",
  "kickoff-frozen-not-authorized-as-current-product-state",
] as const;

export interface Phase3AuthorizationEvidence {
  engineeringSlice: typeof PHASE3_PRODUCT_ENGINEERING_SLICE;
  authorizationStatus: typeof PHASE3_AUTHORIZATION_STATUS;
  implementationStatus: typeof PHASE3_IMPLEMENTATION_STATUS;
  authorizedTrustClass: typeof PHASE3_AUTHORIZED_TRUST_CLASS;
  orgAuthoritativeConfirmedState: typeof PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE;
  grantSource: typeof PHASE3_GRANT_SOURCE;
  grantRecordedAt: typeof PHASE3_GRANT_RECORDED_AT;
  controlsFile: typeof PHASE3_CONTROLS_FILE;
  productBaselinePreserved: typeof PHASE3_KICKOFF_PRODUCT_BASELINE;
  schemaVersion: typeof PHASE3_KICKOFF_SCHEMA_VERSION;
  cri00Disposition: typeof PHASE3_CRI00_DISPOSITION;
  cri00Tracking: typeof PHASE3_CRI00_TRACKING;
  acceptedRiskCount: typeof PHASE3_ACCEPTED_RISK_COUNT;
  ownerState: typeof PHASE3_OWNER_STATE;
  cri01IntegrityTrustedReadiness: typeof PHASE3_CRI01_INTEGRITY_TRUSTED_READINESS;
  authorizedCapabilities: typeof PHASE3_PROPOSED_CAPABILITIES;
  explicitlyExcluded: typeof PHASE3_EXPLICITLY_EXCLUDED;
  rejectedInferences: typeof PHASE3_AUTH_REJECTED_INFERENCES;
  nonClaims: typeof PHASE3_AUTH_NON_CLAIMS;
  packDocuments: string[];
  executionTrees: typeof PHASE3_EXECUTION_TREES_REQUIRED;
  evidencePath: typeof PHASE3_AUTH_EVIDENCE_PATH;
  historicalKickoff: {
    kickoffReadinessStatus: typeof PHASE3_KICKOFF_READINESS_STATUS;
    residualHonestyStatus: typeof PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS;
    evidencePath: typeof PHASE3_KICKOFF_EVIDENCE_PATH;
    evidenceDigest: typeof PHASE3_RESIDUAL_PINNED_KICKOFF.evidenceDigest;
  };
  selfApproved: false;
}

export function buildPhase3AuthorizationEvidence(): Phase3AuthorizationEvidence {
  return {
    engineeringSlice: PHASE3_PRODUCT_ENGINEERING_SLICE,
    authorizationStatus: PHASE3_AUTHORIZATION_STATUS,
    implementationStatus: PHASE3_IMPLEMENTATION_STATUS,
    authorizedTrustClass: PHASE3_AUTHORIZED_TRUST_CLASS,
    orgAuthoritativeConfirmedState: PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE,
    grantSource: PHASE3_GRANT_SOURCE,
    grantRecordedAt: PHASE3_GRANT_RECORDED_AT,
    controlsFile: PHASE3_CONTROLS_FILE,
    productBaselinePreserved: PHASE3_KICKOFF_PRODUCT_BASELINE,
    schemaVersion: PHASE3_KICKOFF_SCHEMA_VERSION,
    cri00Disposition: PHASE3_CRI00_DISPOSITION,
    cri00Tracking: PHASE3_CRI00_TRACKING,
    acceptedRiskCount: PHASE3_ACCEPTED_RISK_COUNT,
    ownerState: PHASE3_OWNER_STATE,
    cri01IntegrityTrustedReadiness: PHASE3_CRI01_INTEGRITY_TRUSTED_READINESS,
    authorizedCapabilities: PHASE3_PROPOSED_CAPABILITIES,
    explicitlyExcluded: PHASE3_EXPLICITLY_EXCLUDED,
    rejectedInferences: PHASE3_AUTH_REJECTED_INFERENCES,
    nonClaims: PHASE3_AUTH_NON_CLAIMS,
    packDocuments: [...PHASE3_AUTH_PACK_DOCUMENTS],
    executionTrees: PHASE3_EXECUTION_TREES_REQUIRED,
    evidencePath: PHASE3_AUTH_EVIDENCE_PATH,
    historicalKickoff: {
      kickoffReadinessStatus: PHASE3_KICKOFF_READINESS_STATUS,
      residualHonestyStatus: PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS,
      evidencePath: PHASE3_KICKOFF_EVIDENCE_PATH,
      evidenceDigest: PHASE3_RESIDUAL_PINNED_KICKOFF.evidenceDigest,
    },
    selfApproved: false,
  };
}

export function phase3AuthorizationDigest(
  evidence: Phase3AuthorizationEvidence = buildPhase3AuthorizationEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    authorizationStatus: evidence.authorizationStatus,
    implementationStatus: evidence.implementationStatus,
    authorizedTrustClass: evidence.authorizedTrustClass,
    orgAuthoritativeConfirmedState: evidence.orgAuthoritativeConfirmedState,
    grantSource: evidence.grantSource,
    grantRecordedAt: evidence.grantRecordedAt,
    controlsFile: evidence.controlsFile,
    productBaselinePreserved: evidence.productBaselinePreserved,
    schemaVersion: evidence.schemaVersion,
    cri00Disposition: evidence.cri00Disposition,
    cri00Tracking: evidence.cri00Tracking,
    acceptedRiskCount: evidence.acceptedRiskCount,
    ownerState: evidence.ownerState,
    cri01IntegrityTrustedReadiness: evidence.cri01IntegrityTrustedReadiness,
    authorizedCapabilities: evidence.authorizedCapabilities,
    explicitlyExcluded: evidence.explicitlyExcluded,
    rejectedInferences: evidence.rejectedInferences,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    executionTrees: evidence.executionTrees,
    evidencePath: evidence.evidencePath,
    historicalKickoff: evidence.historicalKickoff,
    selfApproved: evidence.selfApproved,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readPhase3AuthorizationEvidenceFile(
  repoRoot: string,
): Phase3AuthorizationEvidence & { digest: string } {
  const full = path.join(repoRoot, PHASE3_AUTH_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Phase3AuthorizationEvidence & {
    digest: string;
  };
}

export function assertPhase3AuthorizationEvidenceConsistent(
  repoRoot: string,
): Phase3AuthorizationEvidence & { digest: string } {
  const expected = buildPhase3AuthorizationEvidence();
  const expectedDigest = phase3AuthorizationDigest(expected);
  const onDisk = readPhase3AuthorizationEvidenceFile(repoRoot);

  const scalarKeys: (keyof Phase3AuthorizationEvidence)[] = [
    "engineeringSlice",
    "authorizationStatus",
    "implementationStatus",
    "authorizedTrustClass",
    "orgAuthoritativeConfirmedState",
    "grantSource",
    "grantRecordedAt",
    "controlsFile",
    "productBaselinePreserved",
    "schemaVersion",
    "cri00Disposition",
    "cri00Tracking",
    "acceptedRiskCount",
    "ownerState",
    "cri01IntegrityTrustedReadiness",
    "evidencePath",
    "selfApproved",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `phase-3-auth evidence mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  for (const arrKey of [
    "authorizedCapabilities",
    "explicitlyExcluded",
    "rejectedInferences",
    "nonClaims",
    "packDocuments",
    "executionTrees",
    "historicalKickoff",
  ] as const) {
    if (JSON.stringify(onDisk[arrKey]) !== JSON.stringify(expected[arrKey])) {
      throw new Error(`phase-3-auth evidence ${arrKey} mismatch`);
    }
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `phase-3-auth digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

export function assertPhase3ExecutionTreesPresent(repoRoot: string): void {
  for (const rel of PHASE3_EXECUTION_TREES_REQUIRED) {
    const full = path.join(repoRoot, rel);
    if (!existsSync(full)) {
      throw new Error(
        `Phase 3 execution tree missing at ${rel} while status=${PHASE3_AUTHORIZATION_STATUS}`,
      );
    }
  }
}

export function assertPhase3ApprovalChecked(repoRoot: string): void {
  const controls = readFileSync(
    path.join(repoRoot, PHASE3_CONTROLS_FILE),
    "utf8",
  );
  const parsed = parsePhase3ApprovalCheckbox(controls);
  if (!parsed.phase3Approved) {
    throw new Error(
      "Phase 3 APPROVED checkbox must be checked under PHASE_3_AUTHORIZED",
    );
  }
}

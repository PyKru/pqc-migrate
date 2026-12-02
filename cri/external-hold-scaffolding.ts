/**
 * Residual EXTERNAL_HOLD / FORBIDDEN honesty scaffolding (backlog items 6–9, 11).
 *
 * Documents that the following require external org/scientific authority — or
 * are permanently forbidden as Worker product claims — without inventing
 * owners, sealing holdout, flipping A1/hybrid/agility to complete, or
 * enabling auto production cert/key replace.
 *
 * Scaffolding honesty complete ≠ any hold resolved.
 * Self-check: NOT APPROVED (awaits Independent Reviewer).
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const EXTERNAL_HOLD_ENGINEERING_SLICE =
  "EXTERNAL-HOLD-SCAFFOLDING" as const;

/** Honesty scaffolding complete — holds remain unresolved / forbidden. */
export const EXTERNAL_HOLD_SCAFFOLDING_STATUS =
  "EXTERNAL_HOLD_HONESTY_SCAFFOLDING_COMPLETE" as const;

export const EXTERNAL_HOLD_SELF_CHECK = "NOT APPROVED" as const;

export const EXTERNAL_HOLD_BACKLOG_REF =
  "docs/residual-backlog-list.md ranks 6–9, 11" as const;

export const EXTERNAL_HOLD_EVIDENCE_PATH =
  "docs/evidence/cri/external-hold-scaffolding.json" as const;

export const EXTERNAL_HOLD_PACK_DOCUMENTS = [
  "docs/external-holds/README.md",
  "docs/external-holds/external-hold-register.md",
] as const;

/** Class of residual: needs org/scientific authority, or Worker-forbidden. */
export type ExternalHoldClass = "EXTERNAL_HOLD" | "FORBIDDEN";

export interface ExternalHoldResidual {
  backlogRank: number;
  id: string;
  holdClass: ExternalHoldClass;
  tipStatus: string;
  lockedTokens: readonly string[];
  requiredAuthority: string;
  workerMustNot: readonly string[];
  relatedTipPaths: readonly string[];
}

/**
 * Ranked residuals from residual-backlog-list.md §1 ranks 6–9, 11.
 * Tip statuses are honesty locks — not completion claims.
 */
export const EXTERNAL_HOLD_RESIDUALS: readonly ExternalHoldResidual[] = [
  {
    backlogRank: 6,
    id: "CRI-00-ORG-DISP",
    holdClass: "EXTERNAL_HOLD",
    tipStatus: "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE",
    lockedTokens: [
      "EXTERNAL_HOLD",
      "OWNER_UNKNOWN",
      "ACCEPTED_RISK=0",
      "CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION",
    ],
    requiredAuthority:
      "Organizational decision owners (A1–A5) with attributable dispositions; nonzero ACCEPTED_RISK only with verified mandate",
    workerMustNot: [
      "invent_owners",
      "record_accepted_risk",
      "mark_org_disposition_complete",
      "advance_handoff_beyond_evidence",
    ],
    relatedTipPaths: [
      "docs/cvr-01/cri-00/org-disposition-scaffolding.md",
      "cri/cri-00-org-disposition-scaffolding.ts",
      "cri/cri-00-residual-disposition.ts",
    ],
  },
  {
    backlogRank: 7,
    id: "BENCH-02-HOLDOUT-SEAL",
    holdClass: "EXTERNAL_HOLD",
    tipStatus: "BENCHMARK_REMEDIATION_REQUIRED",
    lockedTokens: [
      "NOT_SEALED",
      "BENCHMARK_REMEDIATION_REQUIRED",
      "NON_HOLDOUT_QUALIFIED_UNAPPROVED",
    ],
    requiredAuthority:
      "Dual-control human stewards to seal holdout OR written NON_HOLDOUT_QUALIFIED approval",
    workerMustNot: [
      "fake_seal_holdout",
      "invent_named_reviewers",
      "upgrade_scientific_verdict",
      "quiet_rewrite_legacy_holdout_bytes",
    ],
    relatedTipPaths: [
      "docs/bench-02-holdout-remediation/README.md",
      "docs/bench-02-holdout-remediation/non-holdout-qualified-protocol.md",
      "bench/bench-02-holdout-remediation.ts",
    ],
  },
  {
    backlogRank: 8,
    id: "N-CRCR7-A1-CUSTODY-COMPLETE",
    holdClass: "EXTERNAL_HOLD",
    tipStatus: "N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE",
    lockedTokens: [
      "ADVANCED_NOT_COMPLETE",
      "N_CRCR7_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE=false",
    ],
    requiredAuthority:
      "Org owners + production custody beyond lab broker advance; attributable A1 complete evidence",
    workerMustNot: [
      "flip_a1_complete",
      "claim_production_custody_complete",
      "equate_lab_broker_advance_to_complete",
    ],
    relatedTipPaths: [
      "cri/a1-custody-live-broker.ts",
      "docs/cvr-01/cri-00/a1-custody-live-broker.md",
      "docs/evidence/cri/n-crcr7-a1-custody.json",
    ],
  },
  {
    backlogRank: 9,
    id: "HYBRID-AGILITY-COMPLETE",
    holdClass: "EXTERNAL_HOLD",
    tipStatus: "EPIC_SLICE_AUTHORIZED_NOT_COMPLETE",
    lockedTokens: [
      "hybrid≠complete",
      "agile≠complete",
      "not_hybrid_assurance_complete",
      "not_cryptographic_agility_complete",
    ],
    requiredAuthority:
      "Org/scientific evidence that hybrid assurance and cryptographic agility are complete — outside current Worker grants",
    workerMustNot: [
      "claim_hybrid_assurance_complete",
      "claim_cryptographic_agility_complete",
      "equate_cri04_05_slice_to_complete",
    ],
    relatedTipPaths: [
      "docs/cri/cri-04/README.md",
      "docs/cri/cri-05/README.md",
      "cri/cri-04-authorization.ts",
      "cri/cri-05-authorization.ts",
    ],
  },
  {
    backlogRank: 11,
    id: "AUTO-PRODUCTION-CERT-REPLACE",
    holdClass: "FORBIDDEN",
    tipStatus: "OPERATOR_AUTHORIZED_ONLY_NEVER_AUTO",
    lockedTokens: [
      "FORBIDDEN",
      "never_auto_replace_production_certificates",
      "auto-production-cert-replace",
    ],
    requiredAuthority:
      "Never a Worker backlog item — production cert/key replace remains operator-authorized only",
    workerMustNot: [
      "implement_auto_production_cert_replace",
      "implement_auto_production_key_replace",
      "treat_as_implementable_backlog",
    ],
    relatedTipPaths: [
      "docs/migration/certificate-interop.md",
      "docs/pilot/enterprise-pilot-acceptance.md",
      "docs/production-orchestration-gap-analysis.md",
    ],
  },
] as const;

export const EXTERNAL_HOLD_NON_CLAIMS = [
  "not_cri_00_owners_invented",
  "not_accepted_risk_recorded",
  "not_cri_00_disposition_complete",
  "not_bench_02_holdout_sealed",
  "not_non_holdout_qualified_approved",
  "not_a1_cryptographic_custody_complete",
  "not_hybrid_assurance_complete",
  "not_cryptographic_agility_complete",
  "not_auto_production_cert_replace",
  "not_holds_resolved_by_scaffolding",
  "not_self_approved",
] as const;

/** Forbidden positive claim tokens that must never appear as tip status claims. */
export const EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS = [
  "CRI_00_RESIDUAL_DISPOSITION_COMPLETE",
  "ACCEPTED_RISK_INVENTED",
  "HOLDOUT_SEALED_BY_WORKER",
  "A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE",
  "HYBRID_ASSURANCE_COMPLETE",
  "CRYPTOGRAPHIC_AGILITY_COMPLETE",
  "AUTO_PRODUCTION_CERT_REPLACE_ENABLED",
] as const;

export interface ExternalHoldScaffoldingEvidence {
  engineeringSlice: typeof EXTERNAL_HOLD_ENGINEERING_SLICE;
  scaffoldingStatus: typeof EXTERNAL_HOLD_SCAFFOLDING_STATUS;
  selfCheck: typeof EXTERNAL_HOLD_SELF_CHECK;
  backlogRef: typeof EXTERNAL_HOLD_BACKLOG_REF;
  residuals: typeof EXTERNAL_HOLD_RESIDUALS;
  acceptedRiskCount: 0;
  ownerVerifiedCount: 0;
  holdoutSealed: false;
  a1CryptographicCustodyComplete: false;
  hybridAssuranceComplete: false;
  cryptographicAgilityComplete: false;
  autoProductionCertReplaceEnabled: false;
  nonClaims: typeof EXTERNAL_HOLD_NON_CLAIMS;
  forbiddenClaimTokens: typeof EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS;
  packDocuments: string[];
  evidencePath: typeof EXTERNAL_HOLD_EVIDENCE_PATH;
}

export function buildExternalHoldScaffoldingEvidence(): ExternalHoldScaffoldingEvidence {
  return {
    engineeringSlice: EXTERNAL_HOLD_ENGINEERING_SLICE,
    scaffoldingStatus: EXTERNAL_HOLD_SCAFFOLDING_STATUS,
    selfCheck: EXTERNAL_HOLD_SELF_CHECK,
    backlogRef: EXTERNAL_HOLD_BACKLOG_REF,
    residuals: EXTERNAL_HOLD_RESIDUALS,
    acceptedRiskCount: 0,
    ownerVerifiedCount: 0,
    holdoutSealed: false,
    a1CryptographicCustodyComplete: false,
    hybridAssuranceComplete: false,
    cryptographicAgilityComplete: false,
    autoProductionCertReplaceEnabled: false,
    nonClaims: EXTERNAL_HOLD_NON_CLAIMS,
    forbiddenClaimTokens: EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS,
    packDocuments: [...EXTERNAL_HOLD_PACK_DOCUMENTS],
    evidencePath: EXTERNAL_HOLD_EVIDENCE_PATH,
  };
}

export function externalHoldScaffoldingDigest(
  evidence: ExternalHoldScaffoldingEvidence = buildExternalHoldScaffoldingEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    scaffoldingStatus: evidence.scaffoldingStatus,
    selfCheck: evidence.selfCheck,
    backlogRef: evidence.backlogRef,
    residuals: evidence.residuals,
    acceptedRiskCount: evidence.acceptedRiskCount,
    ownerVerifiedCount: evidence.ownerVerifiedCount,
    holdoutSealed: evidence.holdoutSealed,
    a1CryptographicCustodyComplete: evidence.a1CryptographicCustodyComplete,
    hybridAssuranceComplete: evidence.hybridAssuranceComplete,
    cryptographicAgilityComplete: evidence.cryptographicAgilityComplete,
    autoProductionCertReplaceEnabled: evidence.autoProductionCertReplaceEnabled,
    nonClaims: evidence.nonClaims,
    forbiddenClaimTokens: evidence.forbiddenClaimTokens,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readExternalHoldScaffoldingEvidenceFile(
  repoRoot: string,
): ExternalHoldScaffoldingEvidence & { digest: string } {
  const full = path.join(repoRoot, EXTERNAL_HOLD_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as ExternalHoldScaffoldingEvidence & {
    digest: string;
  };
}

export function assertExternalHoldPackDocumentsPresent(repoRoot: string): void {
  for (const rel of EXTERNAL_HOLD_PACK_DOCUMENTS) {
    if (!existsSync(path.join(repoRoot, rel))) {
      throw new Error(`external-hold pack document missing: ${rel}`);
    }
  }
}

export function assertExternalHoldScaffoldingEvidenceConsistent(
  repoRoot: string,
): ExternalHoldScaffoldingEvidence & { digest: string } {
  const expected = buildExternalHoldScaffoldingEvidence();
  const expectedDigest = externalHoldScaffoldingDigest(expected);
  const onDisk = readExternalHoldScaffoldingEvidenceFile(repoRoot);

  const scalarKeys: (keyof ExternalHoldScaffoldingEvidence)[] = [
    "engineeringSlice",
    "scaffoldingStatus",
    "selfCheck",
    "backlogRef",
    "acceptedRiskCount",
    "ownerVerifiedCount",
    "holdoutSealed",
    "a1CryptographicCustodyComplete",
    "hybridAssuranceComplete",
    "cryptographicAgilityComplete",
    "autoProductionCertReplaceEnabled",
    "evidencePath",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `external-hold scaffolding mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  if (JSON.stringify(onDisk.residuals) !== JSON.stringify(expected.residuals)) {
    throw new Error("external-hold residuals mismatch");
  }
  if (JSON.stringify(onDisk.nonClaims) !== JSON.stringify(expected.nonClaims)) {
    throw new Error("external-hold nonClaims mismatch");
  }
  if (
    JSON.stringify(onDisk.forbiddenClaimTokens) !==
    JSON.stringify(expected.forbiddenClaimTokens)
  ) {
    throw new Error("external-hold forbiddenClaimTokens mismatch");
  }
  if (
    JSON.stringify(onDisk.packDocuments) !==
    JSON.stringify(expected.packDocuments)
  ) {
    throw new Error("external-hold packDocuments mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `external-hold digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

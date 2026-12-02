/**
 * CRI-04 Hybrid Security Assurance — authorization lock.
 *
 * Explicit ENG-ORCH-01 user grant `CRI-04` authorizes this epic slice under the
 * existing CRI shared-research architecture (after CRI-03). CRI-05 remains out
 * of scope. Implementer does **not** self-approve.
 *
 * Honesty retained (non-negotiable):
 * - A1 cryptographic custody is ADVANCED_NOT_COMPLETE — not complete
 * - CRI-00 remains EXTERNAL_HOLD / incomplete; owners unknown; ACCEPTED_RISK=0
 * - CRI-03 independence fallacy model preserved (names ≠ math independence)
 * - Hybrid classical+PQ labeling ≠ hybrid security assurance (composition risk)
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const CRI04_ENGINEERING_SLICE = "CRI-04-HYBRID-SECURITY-ASSURANCE" as const;

export const CRI04_AUTHORIZATION_STATUS = "CRI_04_AUTHORIZED" as const;

export const CRI04_IMPLEMENTATION_STATUS =
  "CRI_04_EPIC_SLICE_IMPLEMENTED_READY_FOR_INDEPENDENT_VERIFICATION" as const;

export const CRI04_CAPABILITY = "HYBRID-ASSURANCE" as const;

export const CRI04_GRANT_SOURCE =
  "ENG-ORCH-01 explicit user grant CRI-04 (CRCR-35)" as const;

export const CRI04_GRANT_RECORDED_AT = "2026-12-02" as const;

export const CRI04_SCHEMA_VERSION = "cri-srm-1.6.0" as const;

/** A1 custody honesty — do not claim complete. */
export const CRI04_A1_CUSTODY_STATUS =
  "N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE" as const;

export const CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE = false as const;

export const CRI04_CRI00_DISPOSITION =
  "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE" as const;

export const CRI04_CRI00_TRACKING = "EXTERNAL_HOLD" as const;

export const CRI04_OWNER_STATE = "OWNER_UNKNOWN" as const;

export const CRI04_ACCEPTED_RISK_COUNT = 0 as const;

export const CRI04_CONTROLS_FILE =
  "docs/cri/cri-04/authorization-record.md" as const;

export const CRI04_EVIDENCE_PATH =
  "docs/evidence/cri/cri-04-hybrid-assurance.json" as const;

export const CRI04_PACK_DOCUMENTS = [
  "docs/cri/cri-04/README.md",
  "docs/cri/cri-04/authorization-record.md",
  "docs/cri/cri-04/architecture.md",
  "docs/cri/cri-04/implementation-report.md",
  "docs/cri/cri-04/limitations.md",
  "docs/cri/cri-04/independent-review-handoff.md",
] as const;

export const CRI04_EXECUTION_TREES = [
  "docs/cri/cri-04",
  "cri/hybrid-assurance-analysis.ts",
  "cri/cri-04-authorization.ts",
] as const;

export const CRI04_AUTHORIZED_CAPABILITIES = [
  "hybrid-construction-inventory",
  "component-security-assumption-analysis",
  "mathematical-diversity-of-hybrid-components",
  "combiner-security-property-structuring",
  "downgrade-resistance-structuring",
  "authentication-binding-structuring",
  "transcript-context-binding-structuring",
  "failure-behavior-structuring",
  "key-lifecycle-notes",
  "provider-compatibility-notes",
  "assurance-level-ladder-honesty",
  "adversarial-hybrid-fallacy-validation",
] as const;

export const CRI04_EXPLICITLY_EXCLUDED = [
  "cri-05-crypto-agility-product",
  "hybrid-assurance-complete-claim",
  "third-party-hybrid-certification",
  "production-hybrid-validation-complete",
  "org-criticality-mapping-without-separate-auth",
  "a1-cryptographic-custody-complete-claim",
  "cri-00-org-disposition-complete",
  "invented-accepted-risk-owners",
  "migration-execution",
  "auto-production-cert-replace",
  "enterprise-ready-claim",
  "self-approval",
] as const;

export const CRI04_NON_CLAIMS = [
  "not_a1_cryptographic_custody_complete",
  "not_cri_00_disposition_complete",
  "not_org_accepted_risk",
  "not_owners_invented",
  "not_cri_05_authorized",
  "not_hybrid_label_as_security_assurance",
  "not_algorithm_name_diversity_as_math_independence",
  "not_hybrid_assurance_complete",
  "not_third_party_certified",
  "not_enterprise_ready",
  "not_migration_execution",
  "not_self_approved",
] as const;

export const CRI04_REJECTED_INFERENCES = [
  "cri-04-as-a1-custody-complete",
  "cri-04-as-cri-00-disposition-complete",
  "cri-04-as-cri-05",
  "hybrid-label-as-composition-safe",
  "concat-combiner-as-hybrid-assurance",
  "name-diversity-as-mathematical-independence",
  "cri-04-impl-as-independent-verification",
  "unit-protocol-structuring-as-third-party-certification",
  "a1-advanced-as-a1-complete",
] as const;

export interface Cri04AuthorizationEvidence {
  engineeringSlice: typeof CRI04_ENGINEERING_SLICE;
  authorizationStatus: typeof CRI04_AUTHORIZATION_STATUS;
  implementationStatus: typeof CRI04_IMPLEMENTATION_STATUS;
  capability: typeof CRI04_CAPABILITY;
  grantSource: typeof CRI04_GRANT_SOURCE;
  grantRecordedAt: typeof CRI04_GRANT_RECORDED_AT;
  controlsFile: typeof CRI04_CONTROLS_FILE;
  schemaVersion: typeof CRI04_SCHEMA_VERSION;
  a1CustodyStatus: typeof CRI04_A1_CUSTODY_STATUS;
  a1CryptographicCustodyComplete: typeof CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE;
  cri00Disposition: typeof CRI04_CRI00_DISPOSITION;
  cri00Tracking: typeof CRI04_CRI00_TRACKING;
  acceptedRiskCount: typeof CRI04_ACCEPTED_RISK_COUNT;
  ownerState: typeof CRI04_OWNER_STATE;
  authorizedCapabilities: typeof CRI04_AUTHORIZED_CAPABILITIES;
  explicitlyExcluded: typeof CRI04_EXPLICITLY_EXCLUDED;
  rejectedInferences: typeof CRI04_REJECTED_INFERENCES;
  nonClaims: typeof CRI04_NON_CLAIMS;
  packDocuments: string[];
  executionTrees: typeof CRI04_EXECUTION_TREES;
  evidencePath: typeof CRI04_EVIDENCE_PATH;
  selfApproved: false;
}

export function buildCri04AuthorizationEvidence(): Cri04AuthorizationEvidence {
  return {
    engineeringSlice: CRI04_ENGINEERING_SLICE,
    authorizationStatus: CRI04_AUTHORIZATION_STATUS,
    implementationStatus: CRI04_IMPLEMENTATION_STATUS,
    capability: CRI04_CAPABILITY,
    grantSource: CRI04_GRANT_SOURCE,
    grantRecordedAt: CRI04_GRANT_RECORDED_AT,
    controlsFile: CRI04_CONTROLS_FILE,
    schemaVersion: CRI04_SCHEMA_VERSION,
    a1CustodyStatus: CRI04_A1_CUSTODY_STATUS,
    a1CryptographicCustodyComplete: CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    cri00Disposition: CRI04_CRI00_DISPOSITION,
    cri00Tracking: CRI04_CRI00_TRACKING,
    acceptedRiskCount: CRI04_ACCEPTED_RISK_COUNT,
    ownerState: CRI04_OWNER_STATE,
    authorizedCapabilities: CRI04_AUTHORIZED_CAPABILITIES,
    explicitlyExcluded: CRI04_EXPLICITLY_EXCLUDED,
    rejectedInferences: CRI04_REJECTED_INFERENCES,
    nonClaims: CRI04_NON_CLAIMS,
    packDocuments: [...CRI04_PACK_DOCUMENTS],
    executionTrees: CRI04_EXECUTION_TREES,
    evidencePath: CRI04_EVIDENCE_PATH,
    selfApproved: false,
  };
}

export function cri04AuthorizationDigest(
  evidence: Cri04AuthorizationEvidence = buildCri04AuthorizationEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    authorizationStatus: evidence.authorizationStatus,
    implementationStatus: evidence.implementationStatus,
    capability: evidence.capability,
    grantSource: evidence.grantSource,
    grantRecordedAt: evidence.grantRecordedAt,
    controlsFile: evidence.controlsFile,
    schemaVersion: evidence.schemaVersion,
    a1CustodyStatus: evidence.a1CustodyStatus,
    a1CryptographicCustodyComplete: evidence.a1CryptographicCustodyComplete,
    cri00Disposition: evidence.cri00Disposition,
    cri00Tracking: evidence.cri00Tracking,
    acceptedRiskCount: evidence.acceptedRiskCount,
    ownerState: evidence.ownerState,
    authorizedCapabilities: evidence.authorizedCapabilities,
    explicitlyExcluded: evidence.explicitlyExcluded,
    rejectedInferences: evidence.rejectedInferences,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    executionTrees: evidence.executionTrees,
    evidencePath: evidence.evidencePath,
    selfApproved: evidence.selfApproved,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readCri04AuthorizationEvidenceFile(
  repoRoot: string,
): Cri04AuthorizationEvidence & { digest: string } {
  const full = path.join(repoRoot, CRI04_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Cri04AuthorizationEvidence & {
    digest: string;
  };
}

export function assertCri04AuthorizationEvidenceConsistent(
  repoRoot: string,
): Cri04AuthorizationEvidence & { digest: string } {
  const expected = buildCri04AuthorizationEvidence();
  const expectedDigest = cri04AuthorizationDigest(expected);
  const onDisk = readCri04AuthorizationEvidenceFile(repoRoot);

  const scalarKeys: (keyof Cri04AuthorizationEvidence)[] = [
    "engineeringSlice",
    "authorizationStatus",
    "implementationStatus",
    "capability",
    "grantSource",
    "grantRecordedAt",
    "controlsFile",
    "schemaVersion",
    "a1CustodyStatus",
    "a1CryptographicCustodyComplete",
    "cri00Disposition",
    "cri00Tracking",
    "acceptedRiskCount",
    "ownerState",
    "evidencePath",
    "selfApproved",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `cri-04-auth evidence mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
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
  ] as const) {
    if (JSON.stringify(onDisk[arrKey]) !== JSON.stringify(expected[arrKey])) {
      throw new Error(`cri-04-auth evidence ${arrKey} mismatch`);
    }
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `cri-04-auth digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

export function assertCri04ExecutionTreesPresent(repoRoot: string): void {
  for (const rel of CRI04_EXECUTION_TREES) {
    const full = path.join(repoRoot, rel);
    if (!existsSync(full)) {
      throw new Error(
        `CRI-04 execution tree missing at ${rel} while status=${CRI04_AUTHORIZATION_STATUS}`,
      );
    }
  }
}

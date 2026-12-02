/**
 * CRI-03 Cryptographic Diversity Intelligence — authorization lock.
 *
 * Explicit ENG-ORCH-01 user grant `CRI-03` authorizes this epic slice under the
 * existing CRI shared-research architecture. Sequential CRI-04/05 remain out of
 * scope. Implementer does **not** self-approve.
 *
 * Honesty retained (non-negotiable):
 * - A1 cryptographic custody is ADVANCED_NOT_COMPLETE (PR #29 lineage) — not complete
 * - CRI-00 remains EXTERNAL_HOLD / incomplete; owners unknown; ACCEPTED_RISK=0
 * - Different algorithm names ≠ mathematical independence
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const CRI03_ENGINEERING_SLICE = "CRI-03-CRYPTO-DIVERSITY-INTEL" as const;

export const CRI03_AUTHORIZATION_STATUS = "CRI_03_AUTHORIZED" as const;

export const CRI03_IMPLEMENTATION_STATUS =
  "CRI_03_EPIC_SLICE_IMPLEMENTED_READY_FOR_INDEPENDENT_VERIFICATION" as const;

export const CRI03_CAPABILITY = "CRYPTO-DIVERSITY-INTEL" as const;

export const CRI03_GRANT_SOURCE =
  "ENG-ORCH-01 explicit user grant CRI-03 (CRCR-34)" as const;

export const CRI03_GRANT_RECORDED_AT = "2026-12-02" as const;

export const CRI03_SCHEMA_VERSION = "cri-srm-1.6.0" as const;

/** A1 custody honesty — do not claim complete. */
export const CRI03_A1_CUSTODY_STATUS =
  "N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE" as const;

export const CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE = false as const;

export const CRI03_CRI00_DISPOSITION =
  "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE" as const;

export const CRI03_CRI00_TRACKING = "EXTERNAL_HOLD" as const;

export const CRI03_OWNER_STATE = "OWNER_UNKNOWN" as const;

export const CRI03_ACCEPTED_RISK_COUNT = 0 as const;

export const CRI03_CONTROLS_FILE =
  "docs/cri/cri-03/authorization-record.md" as const;

export const CRI03_EVIDENCE_PATH =
  "docs/evidence/cri/cri-03-diversity.json" as const;

export const CRI03_PACK_DOCUMENTS = [
  "docs/cri/cri-03/README.md",
  "docs/cri/cri-03/authorization-record.md",
  "docs/cri/cri-03/architecture.md",
  "docs/cri/cri-03/implementation-report.md",
  "docs/cri/cri-03/limitations.md",
  "docs/cri/cri-03/independent-review-handoff.md",
] as const;

export const CRI03_EXECUTION_TREES = [
  "docs/cri/cri-03",
  "cri/diversity-analysis.ts",
  "cri/cri-03-authorization.ts",
] as const;

export const CRI03_AUTHORIZED_CAPABILITIES = [
  "foundation-concentration-analysis",
  "algorithm-parameter-dependency-graph",
  "shared-assumption-detection",
  "shared-attack-dependency-analysis",
  "standardization-maturity-representation",
  "deployment-footprint-via-inventory-bindings",
  "alternative-family-assessment",
  "diversity-evidence-and-explanations",
  "adversarial-diversity-validation",
] as const;

export const CRI03_EXPLICITLY_EXCLUDED = [
  "cri-04-hybrid-assurance-product",
  "cri-05-crypto-agility-product",
  "org-criticality-mapping-without-separate-auth",
  "a1-cryptographic-custody-complete-claim",
  "cri-00-org-disposition-complete",
  "invented-accepted-risk-owners",
  "migration-execution",
  "auto-production-cert-replace",
  "enterprise-ready-claim",
  "self-approval",
] as const;

export const CRI03_NON_CLAIMS = [
  "not_a1_cryptographic_custody_complete",
  "not_cri_00_disposition_complete",
  "not_org_accepted_risk",
  "not_owners_invented",
  "not_cri_04_authorized",
  "not_cri_05_authorized",
  "not_algorithm_name_diversity_as_math_independence",
  "not_enterprise_ready",
  "not_migration_execution",
  "not_self_approved",
] as const;

export const CRI03_REJECTED_INFERENCES = [
  "cri-03-as-a1-custody-complete",
  "cri-03-as-cri-00-disposition-complete",
  "cri-03-as-cri-04-or-05",
  "name-diversity-as-mathematical-independence",
  "cri-03-impl-as-independent-verification",
  "a1-advanced-as-a1-complete",
] as const;

export interface Cri03AuthorizationEvidence {
  engineeringSlice: typeof CRI03_ENGINEERING_SLICE;
  authorizationStatus: typeof CRI03_AUTHORIZATION_STATUS;
  implementationStatus: typeof CRI03_IMPLEMENTATION_STATUS;
  capability: typeof CRI03_CAPABILITY;
  grantSource: typeof CRI03_GRANT_SOURCE;
  grantRecordedAt: typeof CRI03_GRANT_RECORDED_AT;
  controlsFile: typeof CRI03_CONTROLS_FILE;
  schemaVersion: typeof CRI03_SCHEMA_VERSION;
  a1CustodyStatus: typeof CRI03_A1_CUSTODY_STATUS;
  a1CryptographicCustodyComplete: typeof CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE;
  cri00Disposition: typeof CRI03_CRI00_DISPOSITION;
  cri00Tracking: typeof CRI03_CRI00_TRACKING;
  acceptedRiskCount: typeof CRI03_ACCEPTED_RISK_COUNT;
  ownerState: typeof CRI03_OWNER_STATE;
  authorizedCapabilities: typeof CRI03_AUTHORIZED_CAPABILITIES;
  explicitlyExcluded: typeof CRI03_EXPLICITLY_EXCLUDED;
  rejectedInferences: typeof CRI03_REJECTED_INFERENCES;
  nonClaims: typeof CRI03_NON_CLAIMS;
  packDocuments: string[];
  executionTrees: typeof CRI03_EXECUTION_TREES;
  evidencePath: typeof CRI03_EVIDENCE_PATH;
  selfApproved: false;
}

export function buildCri03AuthorizationEvidence(): Cri03AuthorizationEvidence {
  return {
    engineeringSlice: CRI03_ENGINEERING_SLICE,
    authorizationStatus: CRI03_AUTHORIZATION_STATUS,
    implementationStatus: CRI03_IMPLEMENTATION_STATUS,
    capability: CRI03_CAPABILITY,
    grantSource: CRI03_GRANT_SOURCE,
    grantRecordedAt: CRI03_GRANT_RECORDED_AT,
    controlsFile: CRI03_CONTROLS_FILE,
    schemaVersion: CRI03_SCHEMA_VERSION,
    a1CustodyStatus: CRI03_A1_CUSTODY_STATUS,
    a1CryptographicCustodyComplete: CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    cri00Disposition: CRI03_CRI00_DISPOSITION,
    cri00Tracking: CRI03_CRI00_TRACKING,
    acceptedRiskCount: CRI03_ACCEPTED_RISK_COUNT,
    ownerState: CRI03_OWNER_STATE,
    authorizedCapabilities: CRI03_AUTHORIZED_CAPABILITIES,
    explicitlyExcluded: CRI03_EXPLICITLY_EXCLUDED,
    rejectedInferences: CRI03_REJECTED_INFERENCES,
    nonClaims: CRI03_NON_CLAIMS,
    packDocuments: [...CRI03_PACK_DOCUMENTS],
    executionTrees: CRI03_EXECUTION_TREES,
    evidencePath: CRI03_EVIDENCE_PATH,
    selfApproved: false,
  };
}

export function cri03AuthorizationDigest(
  evidence: Cri03AuthorizationEvidence = buildCri03AuthorizationEvidence(),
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

export function readCri03AuthorizationEvidenceFile(
  repoRoot: string,
): Cri03AuthorizationEvidence & { digest: string } {
  const full = path.join(repoRoot, CRI03_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Cri03AuthorizationEvidence & {
    digest: string;
  };
}

export function assertCri03AuthorizationEvidenceConsistent(
  repoRoot: string,
): Cri03AuthorizationEvidence & { digest: string } {
  const expected = buildCri03AuthorizationEvidence();
  const expectedDigest = cri03AuthorizationDigest(expected);
  const onDisk = readCri03AuthorizationEvidenceFile(repoRoot);

  const scalarKeys: (keyof Cri03AuthorizationEvidence)[] = [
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
        `cri-03-auth evidence mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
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
      throw new Error(`cri-03-auth evidence ${arrKey} mismatch`);
    }
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `cri-03-auth digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

export function assertCri03ExecutionTreesPresent(repoRoot: string): void {
  for (const rel of CRI03_EXECUTION_TREES) {
    const full = path.join(repoRoot, rel);
    if (!existsSync(full)) {
      throw new Error(
        `CRI-03 execution tree missing at ${rel} while status=${CRI03_AUTHORIZATION_STATUS}`,
      );
    }
  }
}

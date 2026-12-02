/**
 * CRI-05 Cryptographic Agility — authorization lock.
 *
 * Explicit ENG-ORCH-01 user grant `CRI-05` authorizes this epic slice under the
 * existing CRI shared-research architecture (after CRI-04). Implementer does
 * **not** self-approve.
 *
 * Honesty retained (non-negotiable):
 * - A1 cryptographic custody is ADVANCED_NOT_COMPLETE — not complete
 * - CRI-00 remains EXTERNAL_HOLD / incomplete; owners unknown; ACCEPTED_RISK=0
 * - CRI-03 independence fallacy model preserved (names ≠ math independence)
 * - CRI-04 hybrid classical+PQ labeling ≠ hybrid security assurance
 * - Algorithm / “agile” labeling ≠ cryptographic agility complete
 * - Do not invent org owners
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const CRI05_ENGINEERING_SLICE = "CRI-05-CRYPTOGRAPHIC-AGILITY" as const;

export const CRI05_AUTHORIZATION_STATUS = "CRI_05_AUTHORIZED" as const;

export const CRI05_IMPLEMENTATION_STATUS =
  "CRI_05_EPIC_SLICE_IMPLEMENTED_READY_FOR_INDEPENDENT_VERIFICATION" as const;

export const CRI05_CAPABILITY = "CRYPTO-AGILITY" as const;

export const CRI05_GRANT_SOURCE =
  "ENG-ORCH-01 explicit user grant CRI-05 (CRCR-36)" as const;

export const CRI05_GRANT_RECORDED_AT = "2026-12-02" as const;

export const CRI05_SCHEMA_VERSION = "cri-srm-1.6.0" as const;

/** A1 custody honesty — do not claim complete. */
export const CRI05_A1_CUSTODY_STATUS =
  "N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE" as const;

export const CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE = false as const;

export const CRI05_CRI00_DISPOSITION =
  "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE" as const;

export const CRI05_CRI00_TRACKING = "EXTERNAL_HOLD" as const;

export const CRI05_OWNER_STATE = "OWNER_UNKNOWN" as const;

export const CRI05_ACCEPTED_RISK_COUNT = 0 as const;

export const CRI05_CONTROLS_FILE =
  "docs/cri/cri-05/authorization-record.md" as const;

export const CRI05_EVIDENCE_PATH =
  "docs/evidence/cri/cri-05-crypto-agility.json" as const;

export const CRI05_PACK_DOCUMENTS = [
  "docs/cri/cri-05/README.md",
  "docs/cri/cri-05/authorization-record.md",
  "docs/cri/cri-05/architecture.md",
  "docs/cri/cri-05/implementation-report.md",
  "docs/cri/cri-05/limitations.md",
  "docs/cri/cri-05/independent-review-handoff.md",
] as const;

export const CRI05_EXECUTION_TREES = [
  "docs/cri/cri-05",
  "cri/agility-analysis.ts",
  "cri/cri-05-authorization.ts",
] as const;

export const CRI05_AUTHORIZED_CAPABILITIES = [
  "cryptographic-dependency-mapping",
  "algorithm-parameter-usage-mapping",
  "provider-platform-compatibility-structuring",
  "alternative-discovery-structuring",
  "mathematical-diversity-of-alternatives",
  "hybrid-options-as-migration-bridge-notes",
  "migration-constraint-structuring",
  "performance-capacity-friction-notes",
  "protocol-compatibility-friction-notes",
  "rollback-recovery-friction-notes",
  "swap-readiness-and-path-friction-scoring",
  "adversarial-agility-fallacy-validation",
] as const;

export const CRI05_EXPLICITLY_EXCLUDED = [
  "cryptographic-agility-complete-claim",
  "auto-algorithm-selection-execution",
  "migration-execution",
  "auto-production-cert-replace",
  "org-criticality-mapping-without-separate-auth",
  "a1-cryptographic-custody-complete-claim",
  "cri-00-org-disposition-complete",
  "invented-accepted-risk-owners",
  "hybrid-assurance-complete-claim",
  "third-party-agility-certification",
  "enterprise-ready-claim",
  "self-approval",
] as const;

export const CRI05_NON_CLAIMS = [
  "not_a1_cryptographic_custody_complete",
  "not_cri_00_disposition_complete",
  "not_org_accepted_risk",
  "not_owners_invented",
  "not_agility_label_as_complete",
  "not_alternatives_listed_as_swap_ready",
  "not_algorithm_name_diversity_as_math_independence",
  "not_hybrid_label_as_security_assurance",
  "not_hybrid_assurance_complete",
  "not_cryptographic_agility_complete",
  "not_migration_execution",
  "not_enterprise_ready",
  "not_self_approved",
] as const;

export const CRI05_REJECTED_INFERENCES = [
  "cri-05-as-a1-custody-complete",
  "cri-05-as-cri-00-disposition-complete",
  "agile-label-as-agility-complete",
  "alternatives-listed-as-swap-ready",
  "same-foundation-alt-as-mathematical-independence",
  "hybrid-bridge-as-hybrid-assurance",
  "name-diversity-as-mathematical-independence",
  "cri-05-impl-as-independent-verification",
  "swap-readiness-structuring-as-migration-execution",
  "a1-advanced-as-a1-complete",
] as const;

export interface Cri05AuthorizationEvidence {
  engineeringSlice: typeof CRI05_ENGINEERING_SLICE;
  authorizationStatus: typeof CRI05_AUTHORIZATION_STATUS;
  implementationStatus: typeof CRI05_IMPLEMENTATION_STATUS;
  capability: typeof CRI05_CAPABILITY;
  grantSource: typeof CRI05_GRANT_SOURCE;
  grantRecordedAt: typeof CRI05_GRANT_RECORDED_AT;
  controlsFile: typeof CRI05_CONTROLS_FILE;
  schemaVersion: typeof CRI05_SCHEMA_VERSION;
  a1CustodyStatus: typeof CRI05_A1_CUSTODY_STATUS;
  a1CryptographicCustodyComplete: typeof CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE;
  cri00Disposition: typeof CRI05_CRI00_DISPOSITION;
  cri00Tracking: typeof CRI05_CRI00_TRACKING;
  acceptedRiskCount: typeof CRI05_ACCEPTED_RISK_COUNT;
  ownerState: typeof CRI05_OWNER_STATE;
  authorizedCapabilities: typeof CRI05_AUTHORIZED_CAPABILITIES;
  explicitlyExcluded: typeof CRI05_EXPLICITLY_EXCLUDED;
  rejectedInferences: typeof CRI05_REJECTED_INFERENCES;
  nonClaims: typeof CRI05_NON_CLAIMS;
  packDocuments: string[];
  executionTrees: typeof CRI05_EXECUTION_TREES;
  evidencePath: typeof CRI05_EVIDENCE_PATH;
  selfApproved: false;
}

export function buildCri05AuthorizationEvidence(): Cri05AuthorizationEvidence {
  return {
    engineeringSlice: CRI05_ENGINEERING_SLICE,
    authorizationStatus: CRI05_AUTHORIZATION_STATUS,
    implementationStatus: CRI05_IMPLEMENTATION_STATUS,
    capability: CRI05_CAPABILITY,
    grantSource: CRI05_GRANT_SOURCE,
    grantRecordedAt: CRI05_GRANT_RECORDED_AT,
    controlsFile: CRI05_CONTROLS_FILE,
    schemaVersion: CRI05_SCHEMA_VERSION,
    a1CustodyStatus: CRI05_A1_CUSTODY_STATUS,
    a1CryptographicCustodyComplete: CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    cri00Disposition: CRI05_CRI00_DISPOSITION,
    cri00Tracking: CRI05_CRI00_TRACKING,
    acceptedRiskCount: CRI05_ACCEPTED_RISK_COUNT,
    ownerState: CRI05_OWNER_STATE,
    authorizedCapabilities: CRI05_AUTHORIZED_CAPABILITIES,
    explicitlyExcluded: CRI05_EXPLICITLY_EXCLUDED,
    rejectedInferences: CRI05_REJECTED_INFERENCES,
    nonClaims: CRI05_NON_CLAIMS,
    packDocuments: [...CRI05_PACK_DOCUMENTS],
    executionTrees: CRI05_EXECUTION_TREES,
    evidencePath: CRI05_EVIDENCE_PATH,
    selfApproved: false,
  };
}

export function cri05AuthorizationDigest(
  evidence: Cri05AuthorizationEvidence = buildCri05AuthorizationEvidence(),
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

export function readCri05AuthorizationEvidenceFile(
  repoRoot: string,
): Cri05AuthorizationEvidence & { digest: string } {
  const full = path.join(repoRoot, CRI05_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Cri05AuthorizationEvidence & {
    digest: string;
  };
}

export function assertCri05AuthorizationEvidenceConsistent(
  repoRoot: string,
): Cri05AuthorizationEvidence & { digest: string } {
  const expected = buildCri05AuthorizationEvidence();
  const expectedDigest = cri05AuthorizationDigest(expected);
  const onDisk = readCri05AuthorizationEvidenceFile(repoRoot);

  const scalarKeys: (keyof Cri05AuthorizationEvidence)[] = [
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
        `cri-05-auth evidence mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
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
      throw new Error(`cri-05-auth evidence ${arrKey} mismatch`);
    }
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `cri-05-auth digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

export function assertCri05ExecutionTreesPresent(repoRoot: string): void {
  for (const rel of CRI05_EXECUTION_TREES) {
    const full = path.join(repoRoot, rel);
    if (!existsSync(full)) {
      throw new Error(
        `CRI-05 execution tree missing at ${rel} while status=${CRI05_AUTHORIZATION_STATUS}`,
      );
    }
  }
}

/**
 * BENCH-03 scale/reliability workload authorization + evidence lock.
 *
 * Authorized under explicit user grant for BENCH-03-WL (Request A APPROVED).
 * Does **not** authorize BENCH-04, Phase 3, continuous ingest/product scale,
 * holdout sealing, scientific validation claims, or self-approval.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  BENCH_AUTH_CONTROLS_FILE,
  BENCH_AUTH_HOLDOUT,
  BENCH_AUTH_PRODUCT_BASELINE,
  BENCH_AUTH_SCHEMA_VERSION,
  BENCH_AUTH_SCIENTIFIC_STATUS,
  parseBenchAuthApprovalCheckboxes,
} from "./authorization-gate";

export const BENCH_03_ENGINEERING_SLICE = "BENCH-03-WL" as const;

export const BENCH_03_WORKLOAD_STATUS =
  "BENCH_03_SCALE_RELIABILITY_WORKLOADS_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW" as const;

export const BENCH_03_TRACK_STATE = "AUTHORIZED" as const;

export const BENCH_03_AUTHORIZED = "BENCH_03_AUTHORIZED" as const;

export const BENCH_03_ENFORCEMENT_ACTION =
  "BENCH_03_IMPLEMENTATION_ALLOWED_PENDING_IR" as const;

export const BENCH_03_DECISION_STATE = "REQUEST_A_APPROVED" as const;

export const BENCH_03_PRODUCT_BASELINE_HISTORICAL =
  BENCH_AUTH_PRODUCT_BASELINE;

/** Explicit later pin for this workload run (origin/main tip at implementation). */
export const BENCH_03_PRODUCT_BASELINE_PIN =
  "982bb6d46235cc8751253de6e4864e35007fc4c9" as const;

export const BENCH_03_SCHEMA_VERSION = BENCH_AUTH_SCHEMA_VERSION;

export const BENCH_03_SCIENTIFIC_STATUS = BENCH_AUTH_SCIENTIFIC_STATUS;

export const BENCH_03_HOLDOUT = BENCH_AUTH_HOLDOUT;

export const BENCH_03_EXECUTION_TREE = "docs/bench-03" as const;

export const BENCH_03_APPROVAL_EVIDENCE = {
  request: "Request A",
  controlsFile: BENCH_AUTH_CONTROLS_FILE,
  grantId: "BENCH-03-WL",
  grantSource:
    "User explicit grant via ENG-ORCH-01 (Engineering Coordinator relay); Request A APPROVED checkbox recorded",
  approvedAt: "2026-12-02",
  approver:
    "User (ENG-ORCH-01 explicit grant; recorded by Implementation Worker — not self-approval of results)",
} as const;

export const BENCH_03_NON_CLAIMS = [
  "not_phase_3_authorized",
  "not_cri_01_05_product_authorized",
  "not_continuous_ingestion_ready",
  "not_production_scale_established",
  "not_holdout_sealed",
  "not_independent_scientific_validation",
  "not_enterprise_ready",
  "not_org_accepted_risk",
  "not_self_approved",
  "not_scientific_accuracy_headline",
  "not_product_performance_tuning_authorized",
] as const;

export const BENCH_03_PACK_DOCUMENTS = [
  "docs/bench-03/README.md",
  "docs/bench-03/environment-freeze.json",
  "docs/bench-03/workload-manifest.json",
  "docs/bench-03/executive-summary.md",
  "docs/bench-03/limitations.md",
  "docs/bench-03/failure-analysis.md",
  "docs/bench-03/independent-review.md",
  "docs/bench-03/reproducibility.md",
  "docs/bench-auth/authorization-request.md",
  "docs/bench-auth/bench-03-scale-reliability-proposal.md",
] as const;

export const BENCH_03_EVIDENCE_PATH =
  "docs/evidence/bench/bench-03-workloads.json" as const;

export const BENCH_03_TIERS = ["T1", "T2", "T3"] as const;
export type Bench03TierId = (typeof BENCH_03_TIERS)[number];

export const BENCH_03_TIER_TARGETS: Record<
  Bench03TierId,
  { assets: number; required: boolean }
> = {
  T1: { assets: 1_000, required: true },
  T2: { assets: 10_000, required: true },
  T3: { assets: 100_000, required: false },
};

export interface Bench03WorkloadEvidence {
  engineeringSlice: typeof BENCH_03_ENGINEERING_SLICE;
  workloadStatus: typeof BENCH_03_WORKLOAD_STATUS;
  trackState: typeof BENCH_03_TRACK_STATE;
  authorizedToken: typeof BENCH_03_AUTHORIZED;
  decisionState: typeof BENCH_03_DECISION_STATE;
  enforcementAction: typeof BENCH_03_ENFORCEMENT_ACTION;
  controlsFile: typeof BENCH_AUTH_CONTROLS_FILE;
  approvalEvidence: typeof BENCH_03_APPROVAL_EVIDENCE;
  productBaselineHistorical: typeof BENCH_03_PRODUCT_BASELINE_HISTORICAL;
  productBaselinePin: string;
  schemaVersion: typeof BENCH_03_SCHEMA_VERSION;
  scientificValidation: typeof BENCH_03_SCIENTIFIC_STATUS;
  holdout: typeof BENCH_03_HOLDOUT;
  executionTree: typeof BENCH_03_EXECUTION_TREE;
  implementationArtifactsCreated: true;
  executionTreePresent: true;
  /** False after additive merge with BENCH-04-WL on main. */
  bench04StillNotAuthorized: false;
  nonClaims: typeof BENCH_03_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof BENCH_03_EVIDENCE_PATH;
  selfCheck: "NOT_APPROVED";
}

export function buildBench03WorkloadEvidence(
  productBaselinePin: string = process.env.BENCH03_BASELINE_PIN?.trim() ||
    BENCH_03_PRODUCT_BASELINE_PIN,
): Bench03WorkloadEvidence {
  return {
    engineeringSlice: BENCH_03_ENGINEERING_SLICE,
    workloadStatus: BENCH_03_WORKLOAD_STATUS,
    trackState: BENCH_03_TRACK_STATE,
    authorizedToken: BENCH_03_AUTHORIZED,
    decisionState: BENCH_03_DECISION_STATE,
    enforcementAction: BENCH_03_ENFORCEMENT_ACTION,
    controlsFile: BENCH_AUTH_CONTROLS_FILE,
    approvalEvidence: BENCH_03_APPROVAL_EVIDENCE,
    productBaselineHistorical: BENCH_03_PRODUCT_BASELINE_HISTORICAL,
    productBaselinePin,
    schemaVersion: BENCH_03_SCHEMA_VERSION,
    scientificValidation: BENCH_03_SCIENTIFIC_STATUS,
    holdout: BENCH_03_HOLDOUT,
    executionTree: BENCH_03_EXECUTION_TREE,
    implementationArtifactsCreated: true,
    executionTreePresent: true,
    bench04StillNotAuthorized: false,
    nonClaims: BENCH_03_NON_CLAIMS,
    packDocuments: [...BENCH_03_PACK_DOCUMENTS],
    evidencePath: BENCH_03_EVIDENCE_PATH,
    selfCheck: "NOT_APPROVED",
  };
}

export function bench03WorkloadDigest(
  evidence: Bench03WorkloadEvidence = buildBench03WorkloadEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    workloadStatus: evidence.workloadStatus,
    trackState: evidence.trackState,
    authorizedToken: evidence.authorizedToken,
    decisionState: evidence.decisionState,
    enforcementAction: evidence.enforcementAction,
    controlsFile: evidence.controlsFile,
    approvalEvidence: evidence.approvalEvidence,
    productBaselineHistorical: evidence.productBaselineHistorical,
    productBaselinePin: evidence.productBaselinePin,
    schemaVersion: evidence.schemaVersion,
    scientificValidation: evidence.scientificValidation,
    holdout: evidence.holdout,
    executionTree: evidence.executionTree,
    implementationArtifactsCreated: evidence.implementationArtifactsCreated,
    executionTreePresent: evidence.executionTreePresent,
    bench04StillNotAuthorized: evidence.bench04StillNotAuthorized,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
    selfCheck: evidence.selfCheck,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readBench03WorkloadEvidenceFile(
  repoRoot: string,
): Bench03WorkloadEvidence & { digest: string } {
  const full = path.join(repoRoot, BENCH_03_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Bench03WorkloadEvidence & {
    digest: string;
  };
}

export function assertBench03WorkloadEvidenceConsistent(
  repoRoot: string,
): Bench03WorkloadEvidence & { digest: string } {
  const onDisk = readBench03WorkloadEvidenceFile(repoRoot);
  const expected = buildBench03WorkloadEvidence(onDisk.productBaselinePin);
  const expectedDigest = bench03WorkloadDigest(expected);
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `bench-03 workload evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  if (onDisk.trackState !== BENCH_03_TRACK_STATE) {
    throw new Error("bench-03 trackState mismatch");
  }
  if (onDisk.holdout !== BENCH_03_HOLDOUT) {
    throw new Error("bench-03 holdout must remain NOT_SEALED");
  }
  if (onDisk.scientificValidation !== BENCH_03_SCIENTIFIC_STATUS) {
    throw new Error("bench-03 scientific status must remain remediation-required");
  }
  if (onDisk.selfCheck !== "NOT_APPROVED") {
    throw new Error("bench-03 selfCheck must remain NOT_APPROVED");
  }
  return onDisk;
}

export function assertBench03ExecutionTreePresent(repoRoot: string): void {
  const full = path.join(repoRoot, BENCH_03_EXECUTION_TREE);
  if (!existsSync(full)) {
    throw new Error(
      `BENCH-03 execution tree missing at ${BENCH_03_EXECUTION_TREE} while AUTHORIZED`,
    );
  }
}

export function assertBench04ExecutionTreeAbsent(repoRoot: string): void {
  // Compatibility no-op: Request B / BENCH-04 is also AUTHORIZED on main.
  // Retained so older call sites compile; does not require bench-04 absence.
  void repoRoot;
}

export function assertRequestAApprovedInControls(repoRoot: string): void {
  const controls = readFileSync(
    path.join(repoRoot, BENCH_AUTH_CONTROLS_FILE),
    "utf8",
  );
  const parsed = parseBenchAuthApprovalCheckboxes(controls);
  if (!parsed.bench03Approved) {
    throw new Error("Request A APPROVED checkbox missing while BENCH-03 AUTHORIZED");
  }
  // Request B may also be APPROVED (additive coexistence with BENCH-04-WL).
}

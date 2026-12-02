/**
 * BENCH-03 / BENCH-04 authorization-gate resolution lock.
 *
 * Completes the *gate-resolution* honesty pack under an explicit per-slice
 * grant. Does **not** authorize BENCH-03/04 workload implementation, product
 * changes, Phase 3, CRI-01…05 capability, continuous ingest/scale, or org
 * ACCEPTED_RISK inventing.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const BENCH_AUTH_ENGINEERING_SLICE =
  "BENCH-AUTH-GATE-RESOLUTION" as const;

/** Gate-resolution honesty package — complete for this authorized slice. */
export const BENCH_AUTH_GATE_RESOLUTION_STATUS =
  "BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE" as const;

/** Per-track implementation authorization — still absent. */
export const BENCH_AUTH_TRACK_STATE = "NOT_AUTHORIZED" as const;

export const BENCH_AUTH_ENFORCEMENT_ACTION =
  "STOP_NO_IMPLEMENTATION" as const;

export const BENCH_AUTH_PRODUCT_BASELINE =
  "944612e66ba69ae9fc86ec8150266f7699b35a7b" as const;

export const BENCH_AUTH_SCHEMA_VERSION = "cri-srm-1.6.0" as const;

export const BENCH_AUTH_SCIENTIFIC_STATUS =
  "BENCHMARK_REMEDIATION_REQUIRED" as const;

export const BENCH_AUTH_HOLDOUT = "NOT_SEALED" as const;

export const BENCH_AUTH_PROPOSAL_COMMIT =
  "912304297657cc8c279f0d10291aae989bbf76bb" as const;

/** Initial NOT_AUTHORIZED gate audit published after the proposal pack. */
export const BENCH_AUTH_GATE_AUDIT_COMMIT =
  "cf67d302490bba959f3409821de6b9f4346bdda9" as const;

export const BENCH_AUTH_TRACKS = ["BENCH-03", "BENCH-04"] as const;

export type BenchAuthTrackId = (typeof BENCH_AUTH_TRACKS)[number];

export const BENCH_AUTH_TRACK_META = {
  "BENCH-03": {
    name: "Scale and Operational Reliability",
    proposal: "docs/bench-auth/bench-03-scale-reliability-proposal.md",
    executionTree: "docs/bench-03",
  },
  "BENCH-04": {
    name: "CBOM and Ecosystem Interoperability",
    proposal: "docs/bench-auth/bench-04-cbom-interoperability-proposal.md",
    executionTree: "docs/bench-04",
  },
} as const;

export const BENCH_AUTH_REJECTED_INFERENCES = [
  "proposal-commit-alone",
  "combined-authorization",
  "ext-sci-01-package",
  "scientific-remediation-status",
  "gate-resolution-slice-as-track-approval",
  "coordinator-gate-enforcement-as-approval",
] as const;

export const BENCH_AUTH_NON_CLAIMS = [
  "not_bench_03_implementation_authorized",
  "not_bench_04_implementation_authorized",
  "not_phase_3_authorized",
  "not_cri_01_05_product_authorized",
  "not_continuous_ingestion_ready",
  "not_production_scale_established",
  "not_holdout_sealed",
  "not_independent_scientific_validation",
  "not_enterprise_ready",
  "not_org_accepted_risk",
  "not_self_approved",
] as const;

export const BENCH_AUTH_PACK_DOCUMENTS = [
  "docs/bench-auth/README.md",
  "docs/bench-auth/authorization-request.md",
  "docs/bench-auth/authorization-gate-status.md",
  "docs/bench-auth/authorization-gate-status.json",
  "docs/bench-auth/gate-resolution.md",
  "docs/bench-auth/shared-constraints.md",
  "docs/bench-auth/bench-03-scale-reliability-proposal.md",
  "docs/bench-auth/bench-04-cbom-interoperability-proposal.md",
] as const;

export const BENCH_AUTH_EVIDENCE_PATH =
  "docs/evidence/bench/authorization-gate.json" as const;

export const BENCH_AUTH_CONTROLS_FILE =
  "docs/bench-auth/authorization-request.md" as const;

export interface BenchAuthTrackEvidence {
  name: string;
  state: typeof BENCH_AUTH_TRACK_STATE;
  approvalEvidence: null;
  implementationArtifactsCreated: false;
  executionTreeAbsent: true;
  rejectedInferences: typeof BENCH_AUTH_REJECTED_INFERENCES;
}

export interface BenchAuthGateEvidence {
  engineeringSlice: typeof BENCH_AUTH_ENGINEERING_SLICE;
  gateResolutionStatus: typeof BENCH_AUTH_GATE_RESOLUTION_STATUS;
  enforcementAction: typeof BENCH_AUTH_ENFORCEMENT_ACTION;
  controlsFile: typeof BENCH_AUTH_CONTROLS_FILE;
  proposalCommit: typeof BENCH_AUTH_PROPOSAL_COMMIT;
  productBaselinePreserved: typeof BENCH_AUTH_PRODUCT_BASELINE;
  schemaVersion: typeof BENCH_AUTH_SCHEMA_VERSION;
  scientificValidation: typeof BENCH_AUTH_SCIENTIFIC_STATUS;
  holdout: typeof BENCH_AUTH_HOLDOUT;
  tracks: Record<BenchAuthTrackId, BenchAuthTrackEvidence>;
  nonClaims: typeof BENCH_AUTH_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof BENCH_AUTH_EVIDENCE_PATH;
}

function buildTrackEvidence(track: BenchAuthTrackId): BenchAuthTrackEvidence {
  return {
    name: BENCH_AUTH_TRACK_META[track].name,
    state: BENCH_AUTH_TRACK_STATE,
    approvalEvidence: null,
    implementationArtifactsCreated: false,
    executionTreeAbsent: true,
    rejectedInferences: BENCH_AUTH_REJECTED_INFERENCES,
  };
}

export function buildBenchAuthGateEvidence(): BenchAuthGateEvidence {
  return {
    engineeringSlice: BENCH_AUTH_ENGINEERING_SLICE,
    gateResolutionStatus: BENCH_AUTH_GATE_RESOLUTION_STATUS,
    enforcementAction: BENCH_AUTH_ENFORCEMENT_ACTION,
    controlsFile: BENCH_AUTH_CONTROLS_FILE,
    proposalCommit: BENCH_AUTH_PROPOSAL_COMMIT,
    productBaselinePreserved: BENCH_AUTH_PRODUCT_BASELINE,
    schemaVersion: BENCH_AUTH_SCHEMA_VERSION,
    scientificValidation: BENCH_AUTH_SCIENTIFIC_STATUS,
    holdout: BENCH_AUTH_HOLDOUT,
    tracks: {
      "BENCH-03": buildTrackEvidence("BENCH-03"),
      "BENCH-04": buildTrackEvidence("BENCH-04"),
    },
    nonClaims: BENCH_AUTH_NON_CLAIMS,
    packDocuments: [...BENCH_AUTH_PACK_DOCUMENTS],
    evidencePath: BENCH_AUTH_EVIDENCE_PATH,
  };
}

/** Stable digest over canonical gate fields (excludes free-form narrative). */
export function benchAuthGateDigest(
  evidence: BenchAuthGateEvidence = buildBenchAuthGateEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    gateResolutionStatus: evidence.gateResolutionStatus,
    enforcementAction: evidence.enforcementAction,
    controlsFile: evidence.controlsFile,
    proposalCommit: evidence.proposalCommit,
    productBaselinePreserved: evidence.productBaselinePreserved,
    schemaVersion: evidence.schemaVersion,
    scientificValidation: evidence.scientificValidation,
    holdout: evidence.holdout,
    tracks: evidence.tracks,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readBenchAuthEvidenceFile(
  repoRoot: string,
): BenchAuthGateEvidence & { digest: string } {
  const full = path.join(repoRoot, BENCH_AUTH_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as BenchAuthGateEvidence & {
    digest: string;
  };
}

export function assertBenchAuthEvidenceConsistent(
  repoRoot: string,
): BenchAuthGateEvidence & { digest: string } {
  const expected = buildBenchAuthGateEvidence();
  const expectedDigest = benchAuthGateDigest(expected);
  const onDisk = readBenchAuthEvidenceFile(repoRoot);

  const scalarKeys: (keyof BenchAuthGateEvidence)[] = [
    "engineeringSlice",
    "gateResolutionStatus",
    "enforcementAction",
    "controlsFile",
    "proposalCommit",
    "productBaselinePreserved",
    "schemaVersion",
    "scientificValidation",
    "holdout",
    "evidencePath",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `bench-auth evidence field mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  if (JSON.stringify(onDisk.tracks) !== JSON.stringify(expected.tracks)) {
    throw new Error("bench-auth evidence tracks mismatch");
  }
  if (JSON.stringify(onDisk.nonClaims) !== JSON.stringify(expected.nonClaims)) {
    throw new Error("bench-auth evidence nonClaims mismatch");
  }
  if (
    JSON.stringify(onDisk.packDocuments) !==
    JSON.stringify(expected.packDocuments)
  ) {
    throw new Error("bench-auth evidence packDocuments mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `bench-auth evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

/** True when a track execution tree must not exist under NOT_AUTHORIZED. */
export function assertBenchExecutionTreesAbsent(repoRoot: string): void {
  for (const track of BENCH_AUTH_TRACKS) {
    const rel = BENCH_AUTH_TRACK_META[track].executionTree;
    const full = path.join(repoRoot, rel);
    if (existsSync(full)) {
      throw new Error(
        `${track} execution tree unexpectedly present at ${rel} while state=${BENCH_AUTH_TRACK_STATE}`,
      );
    }
  }
}

/**
 * Parse human approval checkboxes from authorization-request.md.
 * APPROVED must remain unchecked for both tracks under this resolution.
 */
export function parseBenchAuthApprovalCheckboxes(controlsMarkdown: string): {
  bench03Approved: boolean;
  bench04Approved: boolean;
} {
  const requestA = controlsMarkdown.split("### Request B")[0] ?? "";
  const requestB = controlsMarkdown.split("### Request B")[1] ?? "";
  const approvedChecked = (section: string): boolean =>
    /^- \[x\] \*\*APPROVED\*\*/im.test(section);
  return {
    bench03Approved: approvedChecked(requestA),
    bench04Approved: approvedChecked(requestB),
  };
}

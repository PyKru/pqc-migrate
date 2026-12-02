/**
 * BENCH-03 / BENCH-04 authorization-gate lock + live per-track state.
 *
 * Gate-resolution honesty remains complete. Live track state is per-track:
 * both BENCH-03 (Request A / BENCH-03-WL) and BENCH-04 (Request B / BENCH-04-WL)
 * are AUTHORIZED after separate explicit grants. Holdout remains NOT_SEALED.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const BENCH_AUTH_ENGINEERING_SLICE =
  "BENCH-AUTH-GATE-RESOLUTION" as const;

export const BENCH_AUTH_GATE_RESOLUTION_STATUS =
  "BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE" as const;

/** Default unauthorized label (for any track still gated). */
export const BENCH_AUTH_TRACK_STATE = "NOT_AUTHORIZED" as const;

export const BENCH_AUTH_TRACK_STATE_UNAUTHORIZED =
  BENCH_AUTH_TRACK_STATE;

export const BENCH_AUTH_TRACK_STATE_AUTHORIZED = "AUTHORIZED" as const;

/**
 * Live enforcement: stop unauthorized tracks only.
 * Both Request A and Request B are currently APPROVED.
 */
export const BENCH_AUTH_ENFORCEMENT_ACTION =
  "STOP_UNAUTHORIZED_TRACKS_ONLY" as const;

export const BENCH_AUTH_PRODUCT_BASELINE =
  "944612e66ba69ae9fc86ec8150266f7699b35a7b" as const;

export const BENCH_AUTH_SCHEMA_VERSION = "cri-srm-1.6.0" as const;

export const BENCH_AUTH_SCIENTIFIC_STATUS =
  "BENCHMARK_REMEDIATION_REQUIRED" as const;

export const BENCH_AUTH_HOLDOUT = "NOT_SEALED" as const;

export const BENCH_AUTH_PROPOSAL_COMMIT =
  "912304297657cc8c279f0d10291aae989bbf76bb" as const;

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
  "bench-03-approval-as-bench-04-approval",
  "bench-04-approval-as-bench-03-approval",
] as const;

export const BENCH_AUTH_NON_CLAIMS = [
  "not_phase_3_authorized",
  "not_cri_01_05_product_authorized",
  "not_continuous_ingestion_ready",
  "not_production_scale_established",
  "not_holdout_sealed",
  "not_independent_scientific_validation",
  "not_enterprise_ready",
  "not_org_accepted_risk",
  "not_self_approved",
  "not_bench_03_self_approved",
  "not_bench_04_self_approved",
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

export const BENCH_03_APPROVAL_EVIDENCE =
  "docs/bench-auth/authorization-request.md §2 Request A APPROVED (ENG-ORCH-01 BENCH-03-WL)" as const;

export const BENCH_04_APPROVAL_EVIDENCE =
  "docs/bench-auth/authorization-request.md §2 Request B APPROVED (ENG-ORCH-01 BENCH-04-WL)" as const;

export type BenchAuthTrackState =
  | typeof BENCH_AUTH_TRACK_STATE
  | typeof BENCH_AUTH_TRACK_STATE_AUTHORIZED;

export interface BenchAuthTrackEvidence {
  name: string;
  state: BenchAuthTrackState;
  approvalEvidence: string | null;
  implementationArtifactsCreated: boolean;
  executionTreeAbsent: boolean;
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
  if (track === "BENCH-03") {
    return {
      name: BENCH_AUTH_TRACK_META[track].name,
      state: BENCH_AUTH_TRACK_STATE_AUTHORIZED,
      approvalEvidence: BENCH_03_APPROVAL_EVIDENCE,
      implementationArtifactsCreated: true,
      executionTreeAbsent: false,
      rejectedInferences: BENCH_AUTH_REJECTED_INFERENCES,
    };
  }
  return {
    name: BENCH_AUTH_TRACK_META[track].name,
    state: BENCH_AUTH_TRACK_STATE_AUTHORIZED,
    approvalEvidence: BENCH_04_APPROVAL_EVIDENCE,
    implementationArtifactsCreated: true,
    executionTreeAbsent: false,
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

/**
 * Unauthorized tracks must not have execution trees.
 * Authorized tracks must have theirs present.
 */
export function assertBenchExecutionTreesAbsent(repoRoot: string): void {
  const evidence = buildBenchAuthGateEvidence();
  for (const track of BENCH_AUTH_TRACKS) {
    const rel = BENCH_AUTH_TRACK_META[track].executionTree;
    const full = path.join(repoRoot, rel);
    const present = existsSync(full);
    if (evidence.tracks[track].state === BENCH_AUTH_TRACK_STATE) {
      if (present) {
        throw new Error(
          `${track} execution tree unexpectedly present at ${rel} while state=${BENCH_AUTH_TRACK_STATE}`,
        );
      }
    } else if (!present) {
      throw new Error(
        `${track} execution tree missing at ${rel} while state=${evidence.tracks[track].state}`,
      );
    }
  }
}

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

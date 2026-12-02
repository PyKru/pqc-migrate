/**
 * BENCH Request A/B decision-pack honesty lock + live decision state.
 *
 * Decision-pack honesty remains complete. Live decision: Request B APPROVED
 * (BENCH-04-WL); Request A still awaiting human decision.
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
  BENCH_AUTH_TRACK_META,
  BENCH_AUTH_TRACK_STATE,
  BENCH_AUTH_TRACK_STATE_AUTHORIZED,
  BENCH_AUTH_TRACKS,
  parseBenchAuthApprovalCheckboxes,
  type BenchAuthTrackId,
  type BenchAuthTrackState,
} from "./authorization-gate";

export const BENCH_REQUEST_AB_ENGINEERING_SLICE =
  "BENCH-REQUEST-AB-DECISION-PACK" as const;

/** Decision-pack honesty package — complete for this authorized slice. */
export const BENCH_REQUEST_AB_DECISION_PACK_STATUS =
  "BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE" as const;

/** Live decision: Request B decided; Request A still open. */
export const BENCH_REQUEST_AB_DECISION_STATE =
  "REQUEST_B_APPROVED_REQUEST_A_AWAITING" as const;

export const BENCH_REQUEST_AB_ENFORCEMENT_ACTION =
  "STOP_UNAUTHORIZED_TRACKS_ONLY" as const;

export const BENCH_REQUEST_AB_PRODUCT_BASELINE = BENCH_AUTH_PRODUCT_BASELINE;

export const BENCH_REQUEST_AB_SCHEMA_VERSION = BENCH_AUTH_SCHEMA_VERSION;

export const BENCH_REQUEST_AB_SCIENTIFIC_STATUS = BENCH_AUTH_SCIENTIFIC_STATUS;

export const BENCH_REQUEST_AB_HOLDOUT = BENCH_AUTH_HOLDOUT;

/** Forbidden positive authorization tokens for BENCH-03 / Phase 3. */
export const BENCH_03_AUTHORIZED_FORBIDDEN = "BENCH_03_AUTHORIZED" as const;
export const BENCH_04_AUTHORIZED_FORBIDDEN = "BENCH_04_AUTHORIZED" as const;

export const BENCH_REQUEST_AB_REJECTED_INFERENCES = [
  "decision-pack-honesty-complete-as-track-approval",
  "gate-resolution-complete-as-track-approval",
  "proposal-commit-alone",
  "combined-authorization",
  "ext-sci-01-package",
  "scientific-remediation-status",
  "coordinator-decision-pack-grant-as-approval",
  "phase3-kickoff-readiness-as-bench-approval",
] as const;

export const BENCH_REQUEST_AB_NON_CLAIMS = [
  "not_bench_03_implementation_authorized",
  "not_request_a_approved",
  "not_phase_3_authorized",
  "not_cri_01_05_product_authorized",
  "not_continuous_ingestion_ready",
  "not_production_scale_established",
  "not_holdout_sealed",
  "not_independent_scientific_validation",
  "not_enterprise_ready",
  "not_org_accepted_risk",
  "not_self_approved",
  "not_bench_04_self_approved",
] as const;

export const BENCH_REQUEST_AB_PACK_DOCUMENTS = [
  "docs/bench-auth/decision-pack/README.md",
  "docs/bench-auth/decision-pack/decision-pack-honesty.md",
  "docs/bench-auth/decision-pack/request-a-decision-dossier.md",
  "docs/bench-auth/decision-pack/request-b-decision-dossier.md",
  "docs/bench-auth/decision-pack/decision-readiness-matrix.md",
  "docs/bench-auth/decision-pack/authorization-gate-status.md",
  "docs/bench-auth/decision-pack/authorization-gate-status.json",
  "docs/bench-auth/authorization-request.md",
] as const;

export const BENCH_REQUEST_AB_EVIDENCE_PATH =
  "docs/evidence/bench/request-ab-decision-pack.json" as const;

export const BENCH_REQUEST_AB_CONTROLS_FILE = BENCH_AUTH_CONTROLS_FILE;

export const BENCH_REQUEST_AB_TRACKS = BENCH_AUTH_TRACKS;

export type BenchRequestAbTrackId = BenchAuthTrackId;

export interface BenchRequestAbTrackEvidence {
  name: string;
  requestLabel: "Request A" | "Request B";
  state: BenchAuthTrackState;
  decisionState: typeof BENCH_REQUEST_AB_DECISION_STATE;
  approvalEvidence: string | null;
  implementationArtifactsCreated: boolean;
  executionTreeAbsent: boolean;
  proposal: string;
  executionTree: string;
  rejectedInferences: typeof BENCH_REQUEST_AB_REJECTED_INFERENCES;
}

export interface BenchRequestAbDecisionPackEvidence {
  engineeringSlice: typeof BENCH_REQUEST_AB_ENGINEERING_SLICE;
  decisionPackStatus: typeof BENCH_REQUEST_AB_DECISION_PACK_STATUS;
  decisionState: typeof BENCH_REQUEST_AB_DECISION_STATE;
  enforcementAction: typeof BENCH_REQUEST_AB_ENFORCEMENT_ACTION;
  controlsFile: typeof BENCH_REQUEST_AB_CONTROLS_FILE;
  productBaselinePreserved: typeof BENCH_REQUEST_AB_PRODUCT_BASELINE;
  schemaVersion: typeof BENCH_REQUEST_AB_SCHEMA_VERSION;
  scientificValidation: typeof BENCH_REQUEST_AB_SCIENTIFIC_STATUS;
  holdout: typeof BENCH_REQUEST_AB_HOLDOUT;
  tracks: Record<BenchRequestAbTrackId, BenchRequestAbTrackEvidence>;
  rejectedInferences: typeof BENCH_REQUEST_AB_REJECTED_INFERENCES;
  nonClaims: typeof BENCH_REQUEST_AB_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof BENCH_REQUEST_AB_EVIDENCE_PATH;
  approvalEvidence: string;
  implementationArtifactsCreated: boolean;
  executionTreesAbsent: false;
}

const TRACK_REQUEST_LABEL: Record<
  BenchRequestAbTrackId,
  "Request A" | "Request B"
> = {
  "BENCH-03": "Request A",
  "BENCH-04": "Request B",
};

function buildTrackEvidence(
  track: BenchRequestAbTrackId,
): BenchRequestAbTrackEvidence {
  if (track === "BENCH-04") {
    return {
      name: BENCH_AUTH_TRACK_META[track].name,
      requestLabel: TRACK_REQUEST_LABEL[track],
      state: BENCH_AUTH_TRACK_STATE_AUTHORIZED,
      decisionState: BENCH_REQUEST_AB_DECISION_STATE,
      approvalEvidence:
        "docs/bench-auth/authorization-request.md §2 Request B APPROVED (ENG-ORCH-01 BENCH-04-WL)",
      implementationArtifactsCreated: true,
      executionTreeAbsent: false,
      proposal: BENCH_AUTH_TRACK_META[track].proposal,
      executionTree: BENCH_AUTH_TRACK_META[track].executionTree,
      rejectedInferences: BENCH_REQUEST_AB_REJECTED_INFERENCES,
    };
  }
  return {
    name: BENCH_AUTH_TRACK_META[track].name,
    requestLabel: TRACK_REQUEST_LABEL[track],
    state: BENCH_AUTH_TRACK_STATE,
    decisionState: BENCH_REQUEST_AB_DECISION_STATE,
    approvalEvidence: null,
    implementationArtifactsCreated: false,
    executionTreeAbsent: true,
    proposal: BENCH_AUTH_TRACK_META[track].proposal,
    executionTree: BENCH_AUTH_TRACK_META[track].executionTree,
    rejectedInferences: BENCH_REQUEST_AB_REJECTED_INFERENCES,
  };
}

export function buildBenchRequestAbDecisionPackEvidence(): BenchRequestAbDecisionPackEvidence {
  return {
    engineeringSlice: BENCH_REQUEST_AB_ENGINEERING_SLICE,
    decisionPackStatus: BENCH_REQUEST_AB_DECISION_PACK_STATUS,
    decisionState: BENCH_REQUEST_AB_DECISION_STATE,
    enforcementAction: BENCH_REQUEST_AB_ENFORCEMENT_ACTION,
    controlsFile: BENCH_REQUEST_AB_CONTROLS_FILE,
    productBaselinePreserved: BENCH_REQUEST_AB_PRODUCT_BASELINE,
    schemaVersion: BENCH_REQUEST_AB_SCHEMA_VERSION,
    scientificValidation: BENCH_REQUEST_AB_SCIENTIFIC_STATUS,
    holdout: BENCH_REQUEST_AB_HOLDOUT,
    tracks: {
      "BENCH-03": buildTrackEvidence("BENCH-03"),
      "BENCH-04": buildTrackEvidence("BENCH-04"),
    },
    rejectedInferences: BENCH_REQUEST_AB_REJECTED_INFERENCES,
    nonClaims: BENCH_REQUEST_AB_NON_CLAIMS,
    packDocuments: [...BENCH_REQUEST_AB_PACK_DOCUMENTS],
    evidencePath: BENCH_REQUEST_AB_EVIDENCE_PATH,
    approvalEvidence:
      "Request B APPROVED only — Request A still awaiting human decision",
    implementationArtifactsCreated: true,
    executionTreesAbsent: false,
  };
}

/** Stable digest over canonical decision-pack fields. */
export function benchRequestAbDecisionPackDigest(
  evidence: BenchRequestAbDecisionPackEvidence = buildBenchRequestAbDecisionPackEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    decisionPackStatus: evidence.decisionPackStatus,
    decisionState: evidence.decisionState,
    enforcementAction: evidence.enforcementAction,
    controlsFile: evidence.controlsFile,
    productBaselinePreserved: evidence.productBaselinePreserved,
    schemaVersion: evidence.schemaVersion,
    scientificValidation: evidence.scientificValidation,
    holdout: evidence.holdout,
    tracks: evidence.tracks,
    rejectedInferences: evidence.rejectedInferences,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
    approvalEvidence: evidence.approvalEvidence,
    implementationArtifactsCreated: evidence.implementationArtifactsCreated,
    executionTreesAbsent: evidence.executionTreesAbsent,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readBenchRequestAbEvidenceFile(
  repoRoot: string,
): BenchRequestAbDecisionPackEvidence & { digest: string } {
  const full = path.join(repoRoot, BENCH_REQUEST_AB_EVIDENCE_PATH);
  return JSON.parse(
    readFileSync(full, "utf8"),
  ) as BenchRequestAbDecisionPackEvidence & { digest: string };
}

export function assertBenchRequestAbEvidenceConsistent(
  repoRoot: string,
): BenchRequestAbDecisionPackEvidence & { digest: string } {
  const expected = buildBenchRequestAbDecisionPackEvidence();
  const expectedDigest = benchRequestAbDecisionPackDigest(expected);
  const onDisk = readBenchRequestAbEvidenceFile(repoRoot);

  const scalarKeys: (keyof BenchRequestAbDecisionPackEvidence)[] = [
    "engineeringSlice",
    "decisionPackStatus",
    "decisionState",
    "enforcementAction",
    "controlsFile",
    "productBaselinePreserved",
    "schemaVersion",
    "scientificValidation",
    "holdout",
    "evidencePath",
    "approvalEvidence",
    "implementationArtifactsCreated",
    "executionTreesAbsent",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `bench request-ab decision-pack evidence field mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  for (const arrKey of [
    "rejectedInferences",
    "nonClaims",
    "packDocuments",
  ] as const) {
    if (JSON.stringify(onDisk[arrKey]) !== JSON.stringify(expected[arrKey])) {
      throw new Error(
        `bench request-ab decision-pack evidence ${arrKey} mismatch`,
      );
    }
  }
  if (JSON.stringify(onDisk.tracks) !== JSON.stringify(expected.tracks)) {
    throw new Error("bench request-ab decision-pack evidence tracks mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `bench request-ab decision-pack evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

/** Unauthorized trees absent; authorized (BENCH-04) present. */
export function assertBenchRequestAbExecutionTreesAbsent(
  repoRoot: string,
): void {
  const evidence = buildBenchRequestAbDecisionPackEvidence();
  for (const track of BENCH_REQUEST_AB_TRACKS) {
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

/**
 * Parse human approval checkboxes from the shared controls file.
 */
export function parseBenchRequestAbApprovalCheckboxes(
  controlsMarkdown: string,
): {
  bench03Approved: boolean;
  bench04Approved: boolean;
} {
  return parseBenchAuthApprovalCheckboxes(controlsMarkdown);
}

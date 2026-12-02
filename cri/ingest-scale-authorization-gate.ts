/**
 * Continuous research ingestion / scale validation authorization-gate lock.
 *
 * Completes the *gate-resolution* honesty pack under an explicit per-slice
 * grant. Does **not** authorize continuous-ingest product work, scale
 * validation product programs, Phase 3, BENCH workloads, CRI-03…05, invent
 * ACCEPTED_RISK owners, or claim ingestion/scale readiness.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export const INGEST_SCALE_ENGINEERING_SLICE =
  "INGEST-SCALE-AUTH-GATE-RESOLUTION" as const;

/** Gate-resolution honesty package — complete for this authorized slice. */
export const INGEST_SCALE_GATE_RESOLUTION_STATUS =
  "INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE" as const;

/** Per-track implementation authorization — still absent. */
export const INGEST_SCALE_TRACK_STATE = "NOT_AUTHORIZED" as const;

export const INGEST_SCALE_ENFORCEMENT_ACTION =
  "STOP_NO_IMPLEMENTATION" as const;

export const INGEST_SCALE_PRODUCT_BASELINE =
  "944612e66ba69ae9fc86ec8150266f7699b35a7b" as const;

export const INGEST_SCALE_SCHEMA_VERSION = "cri-srm-1.6.0" as const;

export const INGEST_SCALE_ENG17_VERDICT =
  "CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS" as const;

export const INGEST_SCALE_CRI00_DISPOSITION =
  "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE" as const;

/** Forbidden positive readiness tokens — must never appear as status claims. */
export const CONTINUOUS_INGESTION_READY_FORBIDDEN =
  "CONTINUOUS_INGESTION_READY" as const;

export const SCALE_VALIDATION_AUTHORIZED_FORBIDDEN =
  "SCALE_VALIDATION_AUTHORIZED" as const;

export const INGEST_SCALE_TRACKS = [
  "SCALE-VALIDATION",
  "CONTINUOUS-INGEST",
] as const;

export type IngestScaleTrackId = (typeof INGEST_SCALE_TRACKS)[number];

export const INGEST_SCALE_TRACK_META = {
  "SCALE-VALIDATION": {
    name: "Scale Validation Program",
    proposal: "docs/ops-auth/scale-validation-boundary-proposal.md",
    executionTree: "docs/ops-scale",
    entryCondition:
      "Operational behavior stable + representative workloads defined + separately authorized",
  },
  "CONTINUOUS-INGEST": {
    name: "Continuous Research Ingestion",
    proposal: "docs/ops-auth/continuous-ingest-boundary-proposal.md",
    executionTree: "docs/ops-ingest",
    entryCondition:
      "Reconciliation and stale-state handling sufficiently reliable + separately authorized",
  },
} as const;

export const INGEST_SCALE_REJECTED_INFERENCES = [
  "eng17-conditional-accept-as-ingest-scale-auth",
  "eng15-reconcile-mvp-as-continuous-ingest-auth",
  "bench-03-proposal-as-product-scale-auth",
  "master-roadmap-named-next-as-authorization",
  "gate-resolution-slice-as-track-approval",
  "coordinator-gate-honesty-grant-as-product-auth",
  "combined-ingest-and-scale-authorization",
] as const;

export const INGEST_SCALE_NON_CLAIMS = [
  "not_scale_validation_authorized",
  "not_continuous_ingestion_authorized",
  "not_continuous_ingestion_ready",
  "not_production_scale_established",
  "not_phase_3_authorized",
  "not_bench_03_04_workloads_authorized",
  "not_cri_03_05_product_authorized",
  "not_enterprise_ready",
  "not_org_accepted_risk",
  "not_owners_invented",
  "not_self_approved",
] as const;

export const INGEST_SCALE_PACK_DOCUMENTS = [
  "docs/ops-auth/README.md",
  "docs/ops-auth/gate-resolution.md",
  "docs/ops-auth/authorization-request.md",
  "docs/ops-auth/authorization-gate-status.md",
  "docs/ops-auth/authorization-gate-status.json",
  "docs/ops-auth/shared-constraints.md",
  "docs/ops-auth/scale-validation-boundary-proposal.md",
  "docs/ops-auth/continuous-ingest-boundary-proposal.md",
] as const;

export const INGEST_SCALE_EVIDENCE_PATH =
  "docs/evidence/cri/ingest-scale-authorization-gate.json" as const;

export const INGEST_SCALE_CONTROLS_FILE =
  "docs/ops-auth/authorization-request.md" as const;

export interface IngestScaleTrackEvidence {
  name: string;
  state: typeof INGEST_SCALE_TRACK_STATE;
  approvalEvidence: null;
  implementationArtifactsCreated: false;
  executionTreeAbsent: true;
  entryCondition: string;
  rejectedInferences: typeof INGEST_SCALE_REJECTED_INFERENCES;
}

export interface IngestScaleGateEvidence {
  engineeringSlice: typeof INGEST_SCALE_ENGINEERING_SLICE;
  gateResolutionStatus: typeof INGEST_SCALE_GATE_RESOLUTION_STATUS;
  enforcementAction: typeof INGEST_SCALE_ENFORCEMENT_ACTION;
  controlsFile: typeof INGEST_SCALE_CONTROLS_FILE;
  productBaselinePreserved: typeof INGEST_SCALE_PRODUCT_BASELINE;
  schemaVersion: typeof INGEST_SCALE_SCHEMA_VERSION;
  eng17VerdictPreserved: typeof INGEST_SCALE_ENG17_VERDICT;
  cri00Disposition: typeof INGEST_SCALE_CRI00_DISPOSITION;
  tracks: Record<IngestScaleTrackId, IngestScaleTrackEvidence>;
  nonClaims: typeof INGEST_SCALE_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof INGEST_SCALE_EVIDENCE_PATH;
}

function buildTrackEvidence(
  track: IngestScaleTrackId,
): IngestScaleTrackEvidence {
  return {
    name: INGEST_SCALE_TRACK_META[track].name,
    state: INGEST_SCALE_TRACK_STATE,
    approvalEvidence: null,
    implementationArtifactsCreated: false,
    executionTreeAbsent: true,
    entryCondition: INGEST_SCALE_TRACK_META[track].entryCondition,
    rejectedInferences: INGEST_SCALE_REJECTED_INFERENCES,
  };
}

export function buildIngestScaleGateEvidence(): IngestScaleGateEvidence {
  return {
    engineeringSlice: INGEST_SCALE_ENGINEERING_SLICE,
    gateResolutionStatus: INGEST_SCALE_GATE_RESOLUTION_STATUS,
    enforcementAction: INGEST_SCALE_ENFORCEMENT_ACTION,
    controlsFile: INGEST_SCALE_CONTROLS_FILE,
    productBaselinePreserved: INGEST_SCALE_PRODUCT_BASELINE,
    schemaVersion: INGEST_SCALE_SCHEMA_VERSION,
    eng17VerdictPreserved: INGEST_SCALE_ENG17_VERDICT,
    cri00Disposition: INGEST_SCALE_CRI00_DISPOSITION,
    tracks: {
      "SCALE-VALIDATION": buildTrackEvidence("SCALE-VALIDATION"),
      "CONTINUOUS-INGEST": buildTrackEvidence("CONTINUOUS-INGEST"),
    },
    nonClaims: INGEST_SCALE_NON_CLAIMS,
    packDocuments: [...INGEST_SCALE_PACK_DOCUMENTS],
    evidencePath: INGEST_SCALE_EVIDENCE_PATH,
  };
}

/** Stable digest over canonical gate fields (excludes free-form narrative). */
export function ingestScaleGateDigest(
  evidence: IngestScaleGateEvidence = buildIngestScaleGateEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    gateResolutionStatus: evidence.gateResolutionStatus,
    enforcementAction: evidence.enforcementAction,
    controlsFile: evidence.controlsFile,
    productBaselinePreserved: evidence.productBaselinePreserved,
    schemaVersion: evidence.schemaVersion,
    eng17VerdictPreserved: evidence.eng17VerdictPreserved,
    cri00Disposition: evidence.cri00Disposition,
    tracks: evidence.tracks,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readIngestScaleEvidenceFile(
  repoRoot: string,
): IngestScaleGateEvidence & { digest: string } {
  const full = path.join(repoRoot, INGEST_SCALE_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as IngestScaleGateEvidence & {
    digest: string;
  };
}

export function assertIngestScaleEvidenceConsistent(
  repoRoot: string,
): IngestScaleGateEvidence & { digest: string } {
  const expected = buildIngestScaleGateEvidence();
  const expectedDigest = ingestScaleGateDigest(expected);
  const onDisk = readIngestScaleEvidenceFile(repoRoot);

  const scalarKeys: (keyof IngestScaleGateEvidence)[] = [
    "engineeringSlice",
    "gateResolutionStatus",
    "enforcementAction",
    "controlsFile",
    "productBaselinePreserved",
    "schemaVersion",
    "eng17VerdictPreserved",
    "cri00Disposition",
    "evidencePath",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `ingest-scale evidence field mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  if (JSON.stringify(onDisk.tracks) !== JSON.stringify(expected.tracks)) {
    throw new Error("ingest-scale evidence tracks mismatch");
  }
  if (JSON.stringify(onDisk.nonClaims) !== JSON.stringify(expected.nonClaims)) {
    throw new Error("ingest-scale evidence nonClaims mismatch");
  }
  if (
    JSON.stringify(onDisk.packDocuments) !==
    JSON.stringify(expected.packDocuments)
  ) {
    throw new Error("ingest-scale evidence packDocuments mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `ingest-scale evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

/** True when track execution trees must not exist under NOT_AUTHORIZED. */
export function assertIngestScaleExecutionTreesAbsent(repoRoot: string): void {
  for (const track of INGEST_SCALE_TRACKS) {
    const rel = INGEST_SCALE_TRACK_META[track].executionTree;
    const full = path.join(repoRoot, rel);
    if (existsSync(full)) {
      throw new Error(
        `${track} execution tree unexpectedly present at ${rel} while state=${INGEST_SCALE_TRACK_STATE}`,
      );
    }
  }
}

/**
 * Parse human approval checkboxes from authorization-request.md.
 * APPROVED must remain unchecked for both tracks under this resolution.
 */
export function parseIngestScaleApprovalCheckboxes(controlsMarkdown: string): {
  scaleValidationApproved: boolean;
  continuousIngestApproved: boolean;
} {
  const requestA = controlsMarkdown.split("### Request B")[0] ?? "";
  const requestB = controlsMarkdown.split("### Request B")[1] ?? "";
  const approvedChecked = (section: string): boolean =>
    /^- \[x\] \*\*APPROVED\*\*/im.test(section);
  return {
    scaleValidationApproved: approvedChecked(requestA),
    continuousIngestApproved: approvedChecked(requestB),
  };
}

/**
 * CRI-RI controlled-pilot / operational acceptance assessment lock — SoT after
 * CRI-TRANSFORM-01-B23 leaf extract (CRI-ENGINEERING-17).
 *
 * Extracted from `cri/controlled-pilot-acceptance.ts` (compatibility re-export
 * retained at old path). Assessment-only: does not authorize Phase 3,
 * continuous ingest, scale programs, or CRI-00 disposition. Does not expand
 * CRI-01/02 assurance claims; holds unchanged.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

/** Capability tip independently reviewed by ENG-16 (unchanged by this pack). */
export const CONTROLLED_PILOT_CAPABILITY_TIP =
  "944612e66ba69ae9fc86ec8150266f7699b35a7b" as const;

export const CONTROLLED_PILOT_SCHEMA_VERSION = "cri-srm-1.6.0" as const;

export const CONTROLLED_PILOT_ENG16_VERDICT =
  "VERIFIED_WITH_LIMITATIONS" as const;

export const CONTROLLED_PILOT_ASSESSMENT_VERDICT =
  "CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS" as const;

export const CONTROLLED_PILOT_ASSESSMENT_STATUS =
  "CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE" as const;

export const CONTROLLED_PILOT_ENGINEERING_SLICE =
  "CRI-ENGINEERING-17" as const;

/** Explicit non-claims retained in machine evidence. */
export const CONTROLLED_PILOT_NON_CLAIMS = [
  "not_enterprise_ready",
  "not_continuous_ingestion_ready",
  "not_phase_3_authorized",
  "not_cri_00_disposition",
  "not_bench_03_04_authorized",
  "not_independent_review_of_eng17",
] as const;

export const CONTROLLED_PILOT_CONSTRAINTS = [
  "local_first",
  "single_writer",
  "operator_invoked_reconcile",
  "named_ownership_and_cadence_required",
  "no_scheduled_daemon_required_for_pilot",
] as const;

export interface ControlledPilotAcceptanceEvidence {
  engineeringSlice: typeof CONTROLLED_PILOT_ENGINEERING_SLICE;
  status: typeof CONTROLLED_PILOT_ASSESSMENT_STATUS;
  assessmentVerdict: typeof CONTROLLED_PILOT_ASSESSMENT_VERDICT;
  eng16Verdict: typeof CONTROLLED_PILOT_ENG16_VERDICT;
  capabilityTip: typeof CONTROLLED_PILOT_CAPABILITY_TIP;
  schemaVersion: typeof CONTROLLED_PILOT_SCHEMA_VERSION;
  constraints: typeof CONTROLLED_PILOT_CONSTRAINTS;
  nonClaims: typeof CONTROLLED_PILOT_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: string;
}

export const CONTROLLED_PILOT_PACK_DOCUMENTS = [
  "docs/cri/engineering-17/README.md",
  "docs/cri/engineering-17/operational-acceptance-assessment.md",
  "docs/cri/engineering-17/ownership-and-cadence.md",
  "docs/cri/engineering-17/acceptance-criteria.md",
] as const;

export const CONTROLLED_PILOT_EVIDENCE_PATH =
  "docs/evidence/cri/controlled-pilot-acceptance.json" as const;

export function buildControlledPilotAcceptanceEvidence(): ControlledPilotAcceptanceEvidence {
  return {
    engineeringSlice: CONTROLLED_PILOT_ENGINEERING_SLICE,
    status: CONTROLLED_PILOT_ASSESSMENT_STATUS,
    assessmentVerdict: CONTROLLED_PILOT_ASSESSMENT_VERDICT,
    eng16Verdict: CONTROLLED_PILOT_ENG16_VERDICT,
    capabilityTip: CONTROLLED_PILOT_CAPABILITY_TIP,
    schemaVersion: CONTROLLED_PILOT_SCHEMA_VERSION,
    constraints: CONTROLLED_PILOT_CONSTRAINTS,
    nonClaims: CONTROLLED_PILOT_NON_CLAIMS,
    packDocuments: [...CONTROLLED_PILOT_PACK_DOCUMENTS],
    evidencePath: CONTROLLED_PILOT_EVIDENCE_PATH,
  };
}

/** Stable digest over canonical assessment fields (excludes free-form narrative). */
export function controlledPilotAcceptanceDigest(
  evidence: ControlledPilotAcceptanceEvidence = buildControlledPilotAcceptanceEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    status: evidence.status,
    assessmentVerdict: evidence.assessmentVerdict,
    eng16Verdict: evidence.eng16Verdict,
    capabilityTip: evidence.capabilityTip,
    schemaVersion: evidence.schemaVersion,
    constraints: evidence.constraints,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readControlledPilotEvidenceFile(
  repoRoot: string,
): ControlledPilotAcceptanceEvidence & { digest: string } {
  const full = path.join(repoRoot, CONTROLLED_PILOT_EVIDENCE_PATH);
  const raw = JSON.parse(readFileSync(full, "utf8")) as ControlledPilotAcceptanceEvidence & {
    digest: string;
  };
  return raw;
}

export function assertControlledPilotEvidenceConsistent(
  repoRoot: string,
): ControlledPilotAcceptanceEvidence & { digest: string } {
  const expected = buildControlledPilotAcceptanceEvidence();
  const expectedDigest = controlledPilotAcceptanceDigest(expected);
  const onDisk = readControlledPilotEvidenceFile(repoRoot);

  const keys: (keyof ControlledPilotAcceptanceEvidence)[] = [
    "engineeringSlice",
    "status",
    "assessmentVerdict",
    "eng16Verdict",
    "capabilityTip",
    "schemaVersion",
    "evidencePath",
  ];
  for (const key of keys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `controlled-pilot evidence field mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  if (JSON.stringify(onDisk.constraints) !== JSON.stringify(expected.constraints)) {
    throw new Error("controlled-pilot evidence constraints mismatch");
  }
  if (JSON.stringify(onDisk.nonClaims) !== JSON.stringify(expected.nonClaims)) {
    throw new Error("controlled-pilot evidence nonClaims mismatch");
  }
  if (JSON.stringify(onDisk.packDocuments) !== JSON.stringify(expected.packDocuments)) {
    throw new Error("controlled-pilot evidence packDocuments mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `controlled-pilot evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

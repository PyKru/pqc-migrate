/**
 * CRI-RI ENG-17 IR limitations honesty lock — SoT after CRI-TRANSFORM-01-B24
 * leaf extract (L-IR17-01…03).
 *
 * Extracted from `cri/eng17-ir-limitations.ts` (compatibility re-export retained
 * at old path). Documents accepted ENG-17 IR limitations without inventing
 * pilot owners, expanding Phase 3 / BENCH / ingest / scale, or self-approving.
 * Sibling dependency: `./controlled-pilot-acceptance` (B23 leaf). Holds unchanged.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import {
  CONTROLLED_PILOT_ASSESSMENT_STATUS,
  CONTROLLED_PILOT_ASSESSMENT_VERDICT,
  CONTROLLED_PILOT_CAPABILITY_TIP,
  CONTROLLED_PILOT_ENG16_VERDICT,
  CONTROLLED_PILOT_SCHEMA_VERSION,
} from "./controlled-pilot-acceptance";

export const ENG17_IR_LIMITATIONS_SLICE = "CRI-ENGINEERING-17-IR-LIMITATIONS" as const;

/** Engineering honesty package for L-IR17-01…03 — not product remediation. */
export const ENG17_IR_LIMITATIONS_HONESTY_STATUS =
  "CRI_ENG17_IR_LIMITATIONS_HONESTY_COMPLETE" as const;

/** Limitations remain retained / accepted under pilot constraints. */
export const ENG17_IR_LIMITATIONS_RETENTION_STATUS =
  "CRI_ENG17_IR_LIMITATIONS_RETAINED" as const;

export const ENG17_IR_LIMITATION_IDS = [
  "L-IR17-01",
  "L-IR17-02",
  "L-IR17-03",
] as const;

export type Eng17IrLimitationId = (typeof ENG17_IR_LIMITATION_IDS)[number];

/**
 * Per-limitation engineering honesty posture.
 * Disposition is RETAINED — not remediated by inventing owners or product work.
 */
export const ENG17_IR_LIMITATION_POSTURE = {
  "L-IR17-01": {
    title: "sponsor_ownership_checkboxes_unchecked",
    honestyClass: "SPONSOR_ACTION_REQUIRED",
    engineeringAction: "LOCK_BLANK_CHECKBOXES_NO_INVENTED_OWNERS",
    productRemediation: false,
  },
  "L-IR17-02": {
    title: "string_digest_locks_not_ops_reprobe",
    honestyClass: "ASSESSMENT_HONESTY_LOCK",
    engineeringAction: "LOCK_STRING_DIGEST_GATES_EXPLICITLY",
    productRemediation: false,
  },
  "L-IR17-03": {
    title: "eng16_low_residuals_retained_under_pilot",
    honestyClass: "PILOT_CONSTRAINT_ACCEPTANCE",
    engineeringAction: "RETAIN_L_OPS_L_MUT_UNDER_SINGLE_WRITER_CADENCE",
    productRemediation: false,
  },
} as const;

/** ENG-16 Low residuals retained under controlled-pilot constraints (L-IR17-03). */
export const ENG17_RETAINED_ENG16_LOW_RESIDUALS = {
  "L-OPS-01": {
    summary: "no_scheduled_daemon",
    disposition: "ACCEPT_FOR_PILOT",
    constraint: "operator_invoked_cadence",
  },
  "L-OPS-02": {
    summary: "cooperative_lock_only",
    disposition: "ACCEPT_FOR_PILOT",
    constraint: "single_writer_host",
  },
  "L-OPS-03": {
    summary: "multi_writer_os_races_not_probed",
    disposition: "DEFER",
    constraint: "single_writer_host",
  },
  "L-MUT-01": {
    summary: "presentation_fields_not_science",
    disposition: "ACCEPT_FOR_PILOT",
    constraint: "consumer_ignore_presentation_authority",
  },
  "L-MUT-02": {
    summary: "oob_edits_stale_until_reconcile",
    disposition: "ACCEPT_FOR_PILOT",
    constraint: "post_edit_reconcile_and_cadence",
  },
} as const;

export const ENG17_IR_SPONSOR_CHECKLIST_ITEMS = [
  "Reconcile owner named",
  "Research owner named",
  "Sponsor accepts CONDITIONAL ACCEPT + ASSURANCE-BOUNDARY",
  "Single-writer host confirmed",
  "Cadence understood (bootstrap / post-edit / daily floor / pre-readout)",
  "ENG-15 runbook linked in pilot runbook set",
  "No continuous ingest enabled",
] as const;

/** Unchecked marker required in ownership pack (do not invent filled owners). */
export const ENG17_IR_CHECKBOX_UNCHECKED = "☐" as const;

/**
 * Explicit lock class: ENG-17 machine gates are string/digest/pack-existence
 * honesty locks — not freshness/auth/concurrency ops re-probes.
 */
export const ENG17_IR_STRING_LOCK_CLASS =
  "STRING_DIGEST_PACK_LOCK_NOT_OPS_REPROBE" as const;

export const ENG17_IR_NON_CLAIMS = [
  "not_sponsor_owners_named_by_engineering",
  "not_ops_behavior_reprobed_in_this_slice",
  "not_eng16_low_residuals_product_remediated",
  "not_phase_3_authorized",
  "not_bench_workloads_authorized",
  "not_continuous_ingest_or_scale_authorized",
  "not_rewrite_of_eng17_assessment_digest",
  "not_independent_review_self_approval",
  "not_self_approved",
] as const;

export const ENG17_IR_PACK_DOCUMENTS = [
  "docs/cri/engineering-17/README.md",
  "docs/cri/engineering-17/operational-acceptance-assessment.md",
  "docs/cri/engineering-17/ownership-and-cadence.md",
  "docs/cri/engineering-17/acceptance-criteria.md",
  "docs/cri/engineering-17/ir-limitations-honesty.md",
] as const;

export const ENG17_IR_EVIDENCE_PATH =
  "docs/evidence/cri/eng17-ir-limitations.json" as const;

/** Pins reused from frozen ENG-17 assessment (not re-declared as new capability). */
export const ENG17_IR_PINNED_ASSESSMENT = {
  assessmentStatus: CONTROLLED_PILOT_ASSESSMENT_STATUS,
  assessmentVerdict: CONTROLLED_PILOT_ASSESSMENT_VERDICT,
  eng16Verdict: CONTROLLED_PILOT_ENG16_VERDICT,
  capabilityTip: CONTROLLED_PILOT_CAPABILITY_TIP,
  schemaVersion: CONTROLLED_PILOT_SCHEMA_VERSION,
} as const;

export interface Eng17IrLimitationsEvidence {
  engineeringSlice: typeof ENG17_IR_LIMITATIONS_SLICE;
  honestyStatus: typeof ENG17_IR_LIMITATIONS_HONESTY_STATUS;
  retentionStatus: typeof ENG17_IR_LIMITATIONS_RETENTION_STATUS;
  limitationIds: typeof ENG17_IR_LIMITATION_IDS;
  limitationPosture: typeof ENG17_IR_LIMITATION_POSTURE;
  retainedEng16LowResiduals: typeof ENG17_RETAINED_ENG16_LOW_RESIDUALS;
  sponsorChecklistItems: typeof ENG17_IR_SPONSOR_CHECKLIST_ITEMS;
  checkboxUncheckedMarker: typeof ENG17_IR_CHECKBOX_UNCHECKED;
  stringLockClass: typeof ENG17_IR_STRING_LOCK_CLASS;
  pinnedAssessment: typeof ENG17_IR_PINNED_ASSESSMENT;
  ownersInventedCount: 0;
  productRemediationCount: 0;
  nonClaims: typeof ENG17_IR_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: string;
}

export function buildEng17IrLimitationsEvidence(): Eng17IrLimitationsEvidence {
  return {
    engineeringSlice: ENG17_IR_LIMITATIONS_SLICE,
    honestyStatus: ENG17_IR_LIMITATIONS_HONESTY_STATUS,
    retentionStatus: ENG17_IR_LIMITATIONS_RETENTION_STATUS,
    limitationIds: [...ENG17_IR_LIMITATION_IDS] as unknown as typeof ENG17_IR_LIMITATION_IDS,
    limitationPosture: ENG17_IR_LIMITATION_POSTURE,
    retainedEng16LowResiduals: ENG17_RETAINED_ENG16_LOW_RESIDUALS,
    sponsorChecklistItems: [
      ...ENG17_IR_SPONSOR_CHECKLIST_ITEMS,
    ] as unknown as typeof ENG17_IR_SPONSOR_CHECKLIST_ITEMS,
    checkboxUncheckedMarker: ENG17_IR_CHECKBOX_UNCHECKED,
    stringLockClass: ENG17_IR_STRING_LOCK_CLASS,
    pinnedAssessment: ENG17_IR_PINNED_ASSESSMENT,
    ownersInventedCount: 0,
    productRemediationCount: 0,
    nonClaims: ENG17_IR_NON_CLAIMS,
    packDocuments: [...ENG17_IR_PACK_DOCUMENTS],
    evidencePath: ENG17_IR_EVIDENCE_PATH,
  };
}

export function eng17IrLimitationsDigest(
  evidence: Eng17IrLimitationsEvidence = buildEng17IrLimitationsEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    honestyStatus: evidence.honestyStatus,
    retentionStatus: evidence.retentionStatus,
    limitationIds: evidence.limitationIds,
    limitationPosture: evidence.limitationPosture,
    retainedEng16LowResiduals: evidence.retainedEng16LowResiduals,
    sponsorChecklistItems: evidence.sponsorChecklistItems,
    checkboxUncheckedMarker: evidence.checkboxUncheckedMarker,
    stringLockClass: evidence.stringLockClass,
    pinnedAssessment: evidence.pinnedAssessment,
    ownersInventedCount: evidence.ownersInventedCount,
    productRemediationCount: evidence.productRemediationCount,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readEng17IrLimitationsEvidenceFile(
  repoRoot: string,
): Eng17IrLimitationsEvidence & { digest: string } {
  const full = path.join(repoRoot, ENG17_IR_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as Eng17IrLimitationsEvidence & {
    digest: string;
  };
}

export function assertEng17IrLimitationsEvidenceConsistent(
  repoRoot: string,
): Eng17IrLimitationsEvidence & { digest: string } {
  const expected = buildEng17IrLimitationsEvidence();
  const expectedDigest = eng17IrLimitationsDigest(expected);
  const onDisk = readEng17IrLimitationsEvidenceFile(repoRoot);

  const scalarKeys: (keyof Eng17IrLimitationsEvidence)[] = [
    "engineeringSlice",
    "honestyStatus",
    "retentionStatus",
    "checkboxUncheckedMarker",
    "stringLockClass",
    "ownersInventedCount",
    "productRemediationCount",
    "evidencePath",
  ];
  for (const key of scalarKeys) {
    if (onDisk[key] !== expected[key]) {
      throw new Error(
        `eng17-ir-limitations evidence mismatch: ${key} disk=${String(onDisk[key])} expected=${String(expected[key])}`,
      );
    }
  }
  for (const key of [
    "limitationIds",
    "limitationPosture",
    "retainedEng16LowResiduals",
    "sponsorChecklistItems",
    "pinnedAssessment",
    "nonClaims",
    "packDocuments",
  ] as const) {
    if (JSON.stringify(onDisk[key]) !== JSON.stringify(expected[key])) {
      throw new Error(`eng17-ir-limitations evidence mismatch: ${key}`);
    }
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `eng17-ir-limitations digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}

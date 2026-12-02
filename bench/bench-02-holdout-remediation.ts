/**
 * BENCH-02-HOLDOUT — scientific holdout remediation scaffolding.
 *
 * Advances dual-control / NON_HOLDOUT_QUALIFIED protocol machinery under
 * docs/bench-02-holdout-remediation/ without inventing independent humans
 * or sealing the imperfect R2 holdout.
 *
 * Self-check: NOT APPROVED (awaits Independent Reviewer).
 * Verdict retained: BENCHMARK_REMEDIATION_REQUIRED · holdout NOT_SEALED.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import {
  BENCH_AUTH_HOLDOUT,
  BENCH_AUTH_PRODUCT_BASELINE,
  BENCH_AUTH_SCHEMA_VERSION,
  BENCH_AUTH_SCIENTIFIC_STATUS,
} from "./authorization-gate";

export const BENCH_02_HOLDOUT_ENGINEERING_SLICE = "BENCH-02-HOLDOUT" as const;

/** Scaffolding complete — not scientific validation complete. */
export const BENCH_02_HOLDOUT_REMEDIATION_STATUS =
  "BENCH_02_HOLDOUT_REMEDIATION_SCAFFOLDING_COMPLETE" as const;

export const BENCH_02_HOLDOUT_VERDICT = BENCH_AUTH_SCIENTIFIC_STATUS;

export const BENCH_02_HOLDOUT_INTEGRITY = BENCH_AUTH_HOLDOUT;

export const BENCH_02_HOLDOUT_PRODUCT_BASELINE = BENCH_AUTH_PRODUCT_BASELINE;

export const BENCH_02_HOLDOUT_SCHEMA_VERSION = BENCH_AUTH_SCHEMA_VERSION;

export const BENCH_02_HOLDOUT_EXECUTION_TREE =
  "docs/bench-02-holdout-remediation" as const;

export const BENCH_02_HOLDOUT_EVIDENCE_PATH =
  "docs/evidence/bench/bench-02-holdout-remediation.json" as const;

export const BENCH_02_HOLDOUT_APPROVAL_SOURCE =
  "ENG-ORCH-01 explicit grant BENCH-02-HOLDOUT (user-authorized 2026-12-02)" as const;

export const BENCH_02_HOLDOUT_SELF_CHECK = "NOT APPROVED" as const;

/** R2 holdout artifacts that must remain byte-stable (no quiet reseal). */
export const BENCH_02_LEGACY_HOLDOUT_ARTIFACTS = {
  "docs/bench-02-r2-evaluation/holdout/sealed-holdout-labels.json":
    "bb50e25dd3e8742c826fec93d2b4c148cb5e65973b86c541998570549baf3d5c",
  "docs/bench-02-r2-evaluation/corpus/primary-cases.json":
    "f731b2c29f8f4baee7544053495eea65435f342403a5e98f08a43e2753d38b6a",
  // Pin live on-disk bytes (R3 SHA256SUMS.json historically drifted; do not rewrite R3).
  "docs/bench-02-r3-evaluation/holdout-integrity-manifest.json":
    "98e72c4e424738acdbc437c82b3d889d3246e3425a326808ef29f38496e8879a",
} as const;

export const BENCH_02_HOLDOUT_LEGACY_CASE_IDS = [
  "R2P-042",
  "R2P-043",
  "R2P-044",
  "R2P-045",
  "R2P-046",
  "R2P-047",
  "R2P-048",
  "R2P-049",
  "R2P-050",
] as const;

export type EvidenceChecklistItemStatus =
  | "MET"
  | "UNMET"
  | "SCAFFOLD_ONLY"
  | "BLOCKED_EXTERNAL_HUMANS";

export interface EvidenceChecklistItem {
  id: string;
  description: string;
  status: EvidenceChecklistItemStatus;
  notes: string;
}

/**
 * Engagement-readiness upgrade criteria (EXT-SCI-01 §2) plus holdout-path split.
 * Scaffolding may be MET; human/custody outcomes stay UNMET / BLOCKED.
 */
export const BENCH_02_HOLDOUT_EVIDENCE_CHECKLIST: readonly EvidenceChecklistItem[] =
  [
    {
      id: "E1_NAMED_REVIEWERS",
      description: "Named human reviewers with qualifications and COI disclosures",
      status: "BLOCKED_EXTERNAL_HUMANS",
      notes: "Roster empty; no fabricated reviewers",
    },
    {
      id: "E2_INDEPENDENT_INITIAL_LABELS",
      description: "Independent initial labels for the review population",
      status: "BLOCKED_EXTERNAL_HUMANS",
      notes: "Provisional R2 labels are not independent gold",
    },
    {
      id: "E3_ADJUDICATION_RECORDS",
      description: "Adjudication records for disagreements",
      status: "BLOCKED_EXTERNAL_HUMANS",
      notes: "Empty by blocker, not false unanimity",
    },
    {
      id: "E4_BLINDNESS_ATTESTATION",
      description: "Blindness attestation (platform outputs unseen before labels)",
      status: "BLOCKED_EXTERNAL_HUMANS",
      notes: "Process documented; no enrolled attestors",
    },
    {
      id: "E5_FROZEN_INDEPENDENT_GOLD",
      description: "Frozen independent gold + SHA-256 manifest",
      status: "UNMET",
      notes: "independent-gold-labels remain BLOCKED_NO_INDEPENDENT_REVIEWERS",
    },
    {
      id: "E6A_DUAL_CONTROL_SEALED_HOLDOUT",
      description: "New dual-control SEALED holdout with access logs",
      status: "UNMET",
      notes: "Protocol scaffolding present; custody not executed; R2 holdout stays NOT_SEALED",
    },
    {
      id: "E6B_NON_HOLDOUT_QUALIFIED",
      description: "Explicit NON_HOLDOUT_QUALIFIED evaluation mode approved in writing",
      status: "SCAFFOLD_ONLY",
      notes: "Protocol drafted; steward written approval not recorded",
    },
    {
      id: "E7_FROZEN_PROTOCOL_BASELINE",
      description: "Frozen evaluation protocol + product baseline before scoring",
      status: "SCAFFOLD_ONLY",
      notes: "R3 deferred protocol preserved; R4 remediation protocol frozen for scaffolding only",
    },
    {
      id: "E8_CASE_LEVEL_METRICS",
      description: "Case-level metrics recomputed from independent run",
      status: "UNMET",
      notes: "No independent scoring executed in this slice",
    },
    {
      id: "E9_INDEPENDENT_METHODOLOGY_REVIEW",
      description: "Independent methodology review accepting the executed study",
      status: "UNMET",
      notes: "Implementer self-check NOT APPROVED; IR required",
    },
  ] as const;

export const BENCH_02_HOLDOUT_NON_CLAIMS = [
  "not_holdout_sealed",
  "not_independent_scientific_validation",
  "not_fake_independent_humans",
  "not_r2_holdout_promoted_to_sealed",
  "not_bench_03_implementation_authorized_by_this_slice",
  "not_phase_3_authorized",
  "not_cri_03_05_product_authorized",
  "not_continuous_ingestion_ready",
  "not_enterprise_ready",
  "not_self_approved",
  "not_verdict_upgraded",
] as const;

export const BENCH_02_HOLDOUT_PACK_DOCUMENTS = [
  "docs/bench-02-holdout-remediation/README.md",
  "docs/bench-02-holdout-remediation/executive-findings.md",
  "docs/bench-02-holdout-remediation/dual-control-holdout-protocol.md",
  "docs/bench-02-holdout-remediation/non-holdout-qualified-protocol.md",
  "docs/bench-02-holdout-remediation/evidence-upgrade-checklist.md",
  "docs/bench-02-holdout-remediation/evidence-upgrade-checklist.json",
  "docs/bench-02-holdout-remediation/custody-roles-register.json",
  "docs/bench-02-holdout-remediation/access-log.md",
  "docs/bench-02-holdout-remediation/holdout-candidate-redesign.md",
  "docs/bench-02-holdout-remediation/legacy-holdout-integrity.json",
  "docs/bench-02-holdout-remediation/remediation-status.json",
  "docs/bench-02-holdout-remediation/limitations.md",
  "docs/bench-02-holdout-remediation/reproducibility.md",
  "docs/bench-02-holdout-remediation/SHA256SUMS.json",
] as const;

export interface LegacyHoldoutIntegrityResult {
  artifact: string;
  expectedSha256: string;
  actualSha256: string;
  match: boolean;
}

export interface Bench02HoldoutRemediationEvidence {
  engineeringSlice: typeof BENCH_02_HOLDOUT_ENGINEERING_SLICE;
  remediationStatus: typeof BENCH_02_HOLDOUT_REMEDIATION_STATUS;
  scientificValidation: typeof BENCH_02_HOLDOUT_VERDICT;
  holdout: typeof BENCH_02_HOLDOUT_INTEGRITY;
  selfCheck: typeof BENCH_02_HOLDOUT_SELF_CHECK;
  approvalSource: typeof BENCH_02_HOLDOUT_APPROVAL_SOURCE;
  productBaselinePreserved: typeof BENCH_02_HOLDOUT_PRODUCT_BASELINE;
  schemaVersion: typeof BENCH_02_HOLDOUT_SCHEMA_VERSION;
  executionTree: typeof BENCH_02_HOLDOUT_EXECUTION_TREE;
  implementationArtifactsCreated: true;
  productCodeModified: false;
  independentHumansFabricated: false;
  newSealedHoldoutCreated: false;
  legacyHoldoutPromotedToSealed: false;
  dualControlProtocolPresent: true;
  nonHoldoutQualifiedProtocolPresent: true;
  evidenceChecklist: typeof BENCH_02_HOLDOUT_EVIDENCE_CHECKLIST;
  legacyHoldoutCaseIds: typeof BENCH_02_HOLDOUT_LEGACY_CASE_IDS;
  nonClaims: typeof BENCH_02_HOLDOUT_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof BENCH_02_HOLDOUT_EVIDENCE_PATH;
  legacyIntegrity: LegacyHoldoutIntegrityResult[];
  checklistSummary: {
    met: number;
    unmet: number;
    scaffoldOnly: number;
    blockedExternalHumans: number;
    upgradeEligible: false;
  };
}

function sha256Hex(content: string | Buffer): string {
  return createHash("sha256").update(content).digest("hex");
}

export function verifyLegacyHoldoutIntegrity(
  repoRoot: string,
): LegacyHoldoutIntegrityResult[] {
  const results: LegacyHoldoutIntegrityResult[] = [];
  for (const [artifact, expectedSha256] of Object.entries(
    BENCH_02_LEGACY_HOLDOUT_ARTIFACTS,
  )) {
    const full = path.join(repoRoot, artifact);
    if (!existsSync(full)) {
      results.push({
        artifact,
        expectedSha256,
        actualSha256: "",
        match: false,
      });
      continue;
    }
    const actualSha256 = sha256Hex(readFileSync(full));
    results.push({
      artifact,
      expectedSha256,
      actualSha256,
      match: actualSha256 === expectedSha256,
    });
  }
  return results;
}

export function summarizeChecklist(
  checklist: readonly EvidenceChecklistItem[] = BENCH_02_HOLDOUT_EVIDENCE_CHECKLIST,
): Bench02HoldoutRemediationEvidence["checklistSummary"] {
  const summary = {
    met: 0,
    unmet: 0,
    scaffoldOnly: 0,
    blockedExternalHumans: 0,
    upgradeEligible: false as const,
  };
  for (const item of checklist) {
    switch (item.status) {
      case "MET":
        summary.met += 1;
        break;
      case "UNMET":
        summary.unmet += 1;
        break;
      case "SCAFFOLD_ONLY":
        summary.scaffoldOnly += 1;
        break;
      case "BLOCKED_EXTERNAL_HUMANS":
        summary.blockedExternalHumans += 1;
        break;
      default: {
        const _exhaustive: never = item.status;
        throw new Error(`unknown checklist status: ${_exhaustive}`);
      }
    }
  }
  return summary;
}

/** Upgrade is eligible only when E1–E9 are MET (or E6A|E6B MET with peers MET). */
export function isVerdictUpgradeEligible(
  checklist: readonly EvidenceChecklistItem[] = BENCH_02_HOLDOUT_EVIDENCE_CHECKLIST,
): boolean {
  const byId = new Map(checklist.map((c) => [c.id, c]));
  const required = [
    "E1_NAMED_REVIEWERS",
    "E2_INDEPENDENT_INITIAL_LABELS",
    "E3_ADJUDICATION_RECORDS",
    "E4_BLINDNESS_ATTESTATION",
    "E5_FROZEN_INDEPENDENT_GOLD",
    "E7_FROZEN_PROTOCOL_BASELINE",
    "E8_CASE_LEVEL_METRICS",
    "E9_INDEPENDENT_METHODOLOGY_REVIEW",
  ];
  for (const id of required) {
    if (byId.get(id)?.status !== "MET") return false;
  }
  const e6a = byId.get("E6A_DUAL_CONTROL_SEALED_HOLDOUT")?.status === "MET";
  const e6b = byId.get("E6B_NON_HOLDOUT_QUALIFIED")?.status === "MET";
  return e6a || e6b;
}

export function assertHoldoutNotSealed(
  checklist: readonly EvidenceChecklistItem[] = BENCH_02_HOLDOUT_EVIDENCE_CHECKLIST,
): void {
  if (BENCH_02_HOLDOUT_INTEGRITY !== "NOT_SEALED") {
    throw new Error("holdout integrity must remain NOT_SEALED until dual-control evidence");
  }
  if (BENCH_02_HOLDOUT_VERDICT !== "BENCHMARK_REMEDIATION_REQUIRED") {
    throw new Error("scientific verdict must remain BENCHMARK_REMEDIATION_REQUIRED");
  }
  if (isVerdictUpgradeEligible(checklist)) {
    throw new Error(
      "checklist unexpectedly upgrade-eligible — refuse silent verdict upgrade in scaffolding slice",
    );
  }
  const e6a = checklist.find((c) => c.id === "E6A_DUAL_CONTROL_SEALED_HOLDOUT");
  if (e6a?.status === "MET") {
    throw new Error("E6A must not be MET without real dual-control custody evidence");
  }
}

export function buildBench02HoldoutRemediationEvidence(
  repoRoot: string,
): Bench02HoldoutRemediationEvidence {
  assertHoldoutNotSealed();
  const legacyIntegrity = verifyLegacyHoldoutIntegrity(repoRoot);
  for (const row of legacyIntegrity) {
    if (!row.match) {
      throw new Error(
        `legacy holdout integrity mismatch for ${row.artifact}: expected=${row.expectedSha256} actual=${row.actualSha256}`,
      );
    }
  }
  const checklistSummary = summarizeChecklist();
  return {
    engineeringSlice: BENCH_02_HOLDOUT_ENGINEERING_SLICE,
    remediationStatus: BENCH_02_HOLDOUT_REMEDIATION_STATUS,
    scientificValidation: BENCH_02_HOLDOUT_VERDICT,
    holdout: BENCH_02_HOLDOUT_INTEGRITY,
    selfCheck: BENCH_02_HOLDOUT_SELF_CHECK,
    approvalSource: BENCH_02_HOLDOUT_APPROVAL_SOURCE,
    productBaselinePreserved: BENCH_02_HOLDOUT_PRODUCT_BASELINE,
    schemaVersion: BENCH_02_HOLDOUT_SCHEMA_VERSION,
    executionTree: BENCH_02_HOLDOUT_EXECUTION_TREE,
    implementationArtifactsCreated: true,
    productCodeModified: false,
    independentHumansFabricated: false,
    newSealedHoldoutCreated: false,
    legacyHoldoutPromotedToSealed: false,
    dualControlProtocolPresent: true,
    nonHoldoutQualifiedProtocolPresent: true,
    evidenceChecklist: BENCH_02_HOLDOUT_EVIDENCE_CHECKLIST,
    legacyHoldoutCaseIds: BENCH_02_HOLDOUT_LEGACY_CASE_IDS,
    nonClaims: BENCH_02_HOLDOUT_NON_CLAIMS,
    packDocuments: [...BENCH_02_HOLDOUT_PACK_DOCUMENTS],
    evidencePath: BENCH_02_HOLDOUT_EVIDENCE_PATH,
    legacyIntegrity,
    checklistSummary,
  };
}

export function bench02HoldoutRemediationDigest(
  evidence: Bench02HoldoutRemediationEvidence,
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    remediationStatus: evidence.remediationStatus,
    scientificValidation: evidence.scientificValidation,
    holdout: evidence.holdout,
    selfCheck: evidence.selfCheck,
    approvalSource: evidence.approvalSource,
    productBaselinePreserved: evidence.productBaselinePreserved,
    schemaVersion: evidence.schemaVersion,
    executionTree: evidence.executionTree,
    implementationArtifactsCreated: evidence.implementationArtifactsCreated,
    productCodeModified: evidence.productCodeModified,
    independentHumansFabricated: evidence.independentHumansFabricated,
    newSealedHoldoutCreated: evidence.newSealedHoldoutCreated,
    legacyHoldoutPromotedToSealed: evidence.legacyHoldoutPromotedToSealed,
    dualControlProtocolPresent: evidence.dualControlProtocolPresent,
    nonHoldoutQualifiedProtocolPresent:
      evidence.nonHoldoutQualifiedProtocolPresent,
    evidenceChecklist: evidence.evidenceChecklist,
    legacyHoldoutCaseIds: evidence.legacyHoldoutCaseIds,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
    legacyIntegrity: evidence.legacyIntegrity,
    checklistSummary: evidence.checklistSummary,
  });
  return sha256Hex(canonical);
}

export function assertBench02HoldoutPackPresent(repoRoot: string): void {
  for (const rel of BENCH_02_HOLDOUT_PACK_DOCUMENTS) {
    if (!existsSync(path.join(repoRoot, rel))) {
      throw new Error(`missing pack document: ${rel}`);
    }
  }
  if (!existsSync(path.join(repoRoot, BENCH_02_HOLDOUT_EXECUTION_TREE))) {
    throw new Error(`missing execution tree ${BENCH_02_HOLDOUT_EXECUTION_TREE}`);
  }
}

export function assertNoFabricatedReviewers(repoRoot: string): void {
  const rosterPath = path.join(
    repoRoot,
    BENCH_02_HOLDOUT_EXECUTION_TREE,
    "custody-roles-register.json",
  );
  const roster = JSON.parse(readFileSync(rosterPath, "utf8")) as {
    enrolledHumans: unknown[];
    dualControlCustodians: unknown[];
    fabricatedReviewersForbidden: boolean;
  };
  if (!Array.isArray(roster.enrolledHumans) || roster.enrolledHumans.length !== 0) {
    throw new Error("custody roster must have zero enrolled humans in scaffolding slice");
  }
  if (
    !Array.isArray(roster.dualControlCustodians) ||
    roster.dualControlCustodians.length !== 0
  ) {
    throw new Error("dual-control custodians must be empty until real enrollment");
  }
  if (roster.fabricatedReviewersForbidden !== true) {
    throw new Error("fabricatedReviewersForbidden must be true");
  }
}

export function assertBench02HoldoutEvidenceConsistent(
  repoRoot: string,
): Bench02HoldoutRemediationEvidence & { digest: string } {
  assertBench02HoldoutPackPresent(repoRoot);
  assertNoFabricatedReviewers(repoRoot);
  const expected = buildBench02HoldoutRemediationEvidence(repoRoot);
  const expectedDigest = bench02HoldoutRemediationDigest(expected);
  const full = path.join(repoRoot, BENCH_02_HOLDOUT_EVIDENCE_PATH);
  const onDisk = JSON.parse(readFileSync(full, "utf8")) as Bench02HoldoutRemediationEvidence & {
    digest: string;
  };
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `bench-02 holdout evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  if (onDisk.remediationStatus !== BENCH_02_HOLDOUT_REMEDIATION_STATUS) {
    throw new Error("remediationStatus mismatch");
  }
  if (onDisk.holdout !== "NOT_SEALED") {
    throw new Error("evidence must record holdout=NOT_SEALED");
  }
  if (onDisk.scientificValidation !== "BENCHMARK_REMEDIATION_REQUIRED") {
    throw new Error("evidence must retain BENCHMARK_REMEDIATION_REQUIRED");
  }
  if (onDisk.selfCheck !== "NOT APPROVED") {
    throw new Error("selfCheck must remain NOT APPROVED");
  }
  if (onDisk.independentHumansFabricated !== false) {
    throw new Error("independentHumansFabricated must be false");
  }
  if (onDisk.newSealedHoldoutCreated !== false) {
    throw new Error("newSealedHoldoutCreated must be false");
  }
  if (onDisk.legacyHoldoutPromotedToSealed !== false) {
    throw new Error("legacyHoldoutPromotedToSealed must be false");
  }
  if (onDisk.checklistSummary.upgradeEligible !== false) {
    throw new Error("upgradeEligible must be false");
  }
  return onDisk;
}

export function writeBench02HoldoutRemediationArtifacts(repoRoot: string): {
  evidenceDigest: string;
  legacyIntegrity: LegacyHoldoutIntegrityResult[];
} {
  const evidence = buildBench02HoldoutRemediationEvidence(repoRoot);
  const digest = bench02HoldoutRemediationDigest(evidence);

  const tree = path.join(repoRoot, BENCH_02_HOLDOUT_EXECUTION_TREE);
  mkdirSync(tree, { recursive: true });

  writeFileSync(
    path.join(tree, "legacy-holdout-integrity.json"),
    `${JSON.stringify(
      {
        integrityStatus: "NOT_SEALED",
        legacyHoldoutPromotedToSealed: false,
        r3Sha256SumsDriftNoted: true,
        r3Sha256SumsExpectedForManifest:
          "9955cc10dd7cfed46a6ac38e672fab25933537c069ef953bac2565a8360785ac",
        results: evidence.legacyIntegrity,
        verifiedAt: "2026-12-02T08:00:00.000Z",
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  writeFileSync(
    path.join(tree, "evidence-upgrade-checklist.json"),
    `${JSON.stringify(
      {
        protocolId: "bench-02-holdout-remediation-checklist-v1.0.0",
        upgradeEligible: false,
        items: BENCH_02_HOLDOUT_EVIDENCE_CHECKLIST,
        summary: evidence.checklistSummary,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  writeFileSync(
    path.join(tree, "remediation-status.json"),
    `${JSON.stringify(
      {
        engineeringSlice: BENCH_02_HOLDOUT_ENGINEERING_SLICE,
        remediationStatus: BENCH_02_HOLDOUT_REMEDIATION_STATUS,
        scientificValidation: BENCH_02_HOLDOUT_VERDICT,
        holdout: BENCH_02_HOLDOUT_INTEGRITY,
        selfCheck: BENCH_02_HOLDOUT_SELF_CHECK,
        productBaselinePreserved: BENCH_02_HOLDOUT_PRODUCT_BASELINE,
        schemaVersion: BENCH_02_HOLDOUT_SCHEMA_VERSION,
        dualControlProtocolPresent: true,
        nonHoldoutQualifiedProtocolPresent: true,
        newSealedHoldoutCreated: false,
        independentHumansFabricated: false,
        upgradeEligible: false,
        evidenceDigest: digest,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  const evidenceDir = path.dirname(path.join(repoRoot, BENCH_02_HOLDOUT_EVIDENCE_PATH));
  mkdirSync(evidenceDir, { recursive: true });
  writeFileSync(
    path.join(repoRoot, BENCH_02_HOLDOUT_EVIDENCE_PATH),
    `${JSON.stringify({ ...evidence, digest }, null, 2)}\n`,
    "utf8",
  );

  return { evidenceDigest: digest, legacyIntegrity: evidence.legacyIntegrity };
}

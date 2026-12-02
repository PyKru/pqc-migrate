/**
 * BENCH-02-HOLDOUT scientific remediation honesty lock.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  BENCH_02_HOLDOUT_EVIDENCE_PATH,
  BENCH_02_HOLDOUT_EXECUTION_TREE,
  BENCH_02_HOLDOUT_NON_CLAIMS,
  BENCH_02_HOLDOUT_PACK_DOCUMENTS,
  BENCH_02_HOLDOUT_REMEDIATION_STATUS,
  assertBench02HoldoutEvidenceConsistent,
  assertHoldoutNotSealed,
  bench02HoldoutRemediationDigest,
  buildBench02HoldoutRemediationEvidence,
  isVerdictUpgradeEligible,
  summarizeChecklist,
  verifyLegacyHoldoutIntegrity,
} from "../../../bench/bench-02-holdout-remediation";
import {
  BENCH_AUTH_HOLDOUT,
  BENCH_AUTH_SCIENTIFIC_STATUS,
} from "../../../bench/authorization-gate";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("BENCH-02-HOLDOUT scientific remediation", () => {
  it("keeps verdict REMEDIATION_REQUIRED and holdout NOT_SEALED", () => {
    assertHoldoutNotSealed();
    expect(BENCH_AUTH_HOLDOUT).toBe("NOT_SEALED");
    expect(BENCH_AUTH_SCIENTIFIC_STATUS).toBe("BENCHMARK_REMEDIATION_REQUIRED");
    expect(isVerdictUpgradeEligible()).toBe(false);
    const summary = summarizeChecklist();
    expect(summary.upgradeEligible).toBe(false);
    expect(summary.met).toBe(0);
    expect(summary.blockedExternalHumans).toBeGreaterThanOrEqual(4);
  });

  it("re-verifies legacy R2/R3 holdout artifact hashes", () => {
    const rows = verifyLegacyHoldoutIntegrity(REPO);
    expect(rows.length).toBe(3);
    for (const row of rows) {
      expect(row.match, row.artifact).toBe(true);
    }
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertBench02HoldoutEvidenceConsistent(REPO);
    expect(onDisk.remediationStatus).toBe(BENCH_02_HOLDOUT_REMEDIATION_STATUS);
    expect(onDisk.holdout).toBe("NOT_SEALED");
    expect(onDisk.scientificValidation).toBe("BENCHMARK_REMEDIATION_REQUIRED");
    expect(onDisk.selfCheck).toBe("NOT APPROVED");
    expect(onDisk.independentHumansFabricated).toBe(false);
    expect(onDisk.newSealedHoldoutCreated).toBe(false);
    expect(onDisk.legacyHoldoutPromotedToSealed).toBe(false);
    expect(onDisk.productCodeModified).toBe(false);
    expect(onDisk.nonClaims).toEqual([...BENCH_02_HOLDOUT_NON_CLAIMS]);
    expect(onDisk.nonClaims).toContain("not_self_approved");
    expect(onDisk.nonClaims).toContain("not_fake_independent_humans");
    expect(onDisk.evidencePath).toBe(BENCH_02_HOLDOUT_EVIDENCE_PATH);
    expect(onDisk.digest).toBe(
      bench02HoldoutRemediationDigest(buildBench02HoldoutRemediationEvidence(REPO)),
    );
  });

  it("pack documents exist and forbid sealed / fake-human / self-approve inflation", () => {
    for (const rel of BENCH_02_HOLDOUT_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
    }
    expect(existsSync(path.join(REPO, BENCH_02_HOLDOUT_EXECUTION_TREE))).toBe(true);

    const exec = readRepo("docs/bench-02-holdout-remediation/executive-findings.md");
    expect(exec).toContain("NOT APPROVED");
    expect(exec).toContain("NOT_SEALED");
    expect(exec).toContain("BENCHMARK_REMEDIATION_REQUIRED");
    expect(exec).not.toMatch(/\bholdout is sealed\b/i);
    expect(exec).not.toMatch(/\bindependently validated\b/i);

    const roster = JSON.parse(
      readRepo("docs/bench-02-holdout-remediation/custody-roles-register.json"),
    ) as {
      enrolledHumans: unknown[];
      dualControlCustodians: unknown[];
      fabricatedReviewersForbidden: boolean;
    };
    expect(roster.enrolledHumans).toEqual([]);
    expect(roster.dualControlCustodians).toEqual([]);
    expect(roster.fabricatedReviewersForbidden).toBe(true);

    const dual = readRepo(
      "docs/bench-02-holdout-remediation/dual-control-holdout-protocol.md",
    );
    expect(dual).toMatch(/not executed/i);
    expect(dual).toContain("NOT_SEALED");

    const nonHoldout = readRepo(
      "docs/bench-02-holdout-remediation/non-holdout-qualified-protocol.md",
    );
    expect(nonHoldout).toMatch(/unset/i);
  });

  it("does not create a new sealed holdout directory or rewrite R2 labels", () => {
    expect(
      existsSync(path.join(REPO, "docs/bench-02-holdout-remediation/holdout")),
    ).toBe(false);
    const r2 = JSON.parse(
      readRepo("docs/bench-02-r2-evaluation/holdout/sealed-holdout-labels.json"),
    ) as { custody: string };
    expect(r2.custody).toBe("OPERATOR_SEALED_IMPERFECT");
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
  });
});

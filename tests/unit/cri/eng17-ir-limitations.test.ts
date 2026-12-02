/**
 * CRI-ENGINEERING-17 — L-IR17-01…03 honesty locks.
 *
 * String/digest/pack gates only — not ENG-16 ops re-probes.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CONTROLLED_PILOT_CAPABILITY_TIP,
  CONTROLLED_PILOT_EVIDENCE_PATH,
  assertControlledPilotEvidenceConsistent,
} from "../../../cri/controlled-pilot-acceptance";
import {
  ENG17_IR_CHECKBOX_UNCHECKED,
  ENG17_IR_LIMITATION_IDS,
  ENG17_IR_LIMITATIONS_HONESTY_STATUS,
  ENG17_IR_LIMITATIONS_RETENTION_STATUS,
  ENG17_IR_PACK_DOCUMENTS,
  ENG17_IR_SPONSOR_CHECKLIST_ITEMS,
  ENG17_IR_STRING_LOCK_CLASS,
  ENG17_RETAINED_ENG16_LOW_RESIDUALS,
  assertEng17IrLimitationsEvidenceConsistent,
  buildEng17IrLimitationsEvidence,
  eng17IrLimitationsDigest,
} from "../../../cri/eng17-ir-limitations";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CRI-ENGINEERING-17 IR limitations honesty (L-IR17-01…03)", () => {
  it("pins honesty/retention status with zero invented owners or product remediations", () => {
    const evidence = buildEng17IrLimitationsEvidence();
    expect(evidence.honestyStatus).toBe(
      "CRI_ENG17_IR_LIMITATIONS_HONESTY_COMPLETE",
    );
    expect(evidence.honestyStatus).toBe(ENG17_IR_LIMITATIONS_HONESTY_STATUS);
    expect(evidence.retentionStatus).toBe("CRI_ENG17_IR_LIMITATIONS_RETAINED");
    expect(evidence.retentionStatus).toBe(ENG17_IR_LIMITATIONS_RETENTION_STATUS);
    expect(evidence.limitationIds).toEqual([...ENG17_IR_LIMITATION_IDS]);
    expect(evidence.ownersInventedCount).toBe(0);
    expect(evidence.productRemediationCount).toBe(0);
    expect(evidence.stringLockClass).toBe(ENG17_IR_STRING_LOCK_CLASS);
    expect(evidence.stringLockClass).toBe(
      "STRING_DIGEST_PACK_LOCK_NOT_OPS_REPROBE",
    );
    expect(evidence.nonClaims).toContain("not_self_approved");
    expect(evidence.nonClaims).toContain("not_sponsor_owners_named_by_engineering");
    expect(evidence.nonClaims).toContain("not_ops_behavior_reprobed_in_this_slice");
    expect(evidence.nonClaims).toContain(
      "not_eng16_low_residuals_product_remediated",
    );
    expect(evidence.pinnedAssessment.capabilityTip).toBe(
      CONTROLLED_PILOT_CAPABILITY_TIP,
    );
  });

  it("evidence JSON matches module exports and digest", () => {
    const onDisk = assertEng17IrLimitationsEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(eng17IrLimitationsDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
  });

  it("L-IR17-01: sponsor checklist checkboxes remain unchecked (no invented owners)", () => {
    const ownership = readRepo(
      "docs/cri/engineering-17/ownership-and-cadence.md",
    );
    for (const item of ENG17_IR_SPONSOR_CHECKLIST_ITEMS) {
      expect(ownership).toContain(item);
      // Each checklist row must keep the unchecked marker on the same line.
      const line = ownership
        .split("\n")
        .find((l) => l.includes(item));
      expect(line, item).toBeDefined();
      expect(line!).toContain(ENG17_IR_CHECKBOX_UNCHECKED);
      expect(line!).not.toMatch(/[☑✓✔]/);
    }
    // Guard against engineering inventing filled owner names in the checklist.
    expect(ownership).not.toMatch(
      /Reconcile owner named\s*\|\s*[^☐\n]*(?:@|[A-Z][a-z]+\s+[A-Z])/,
    );
    expect(ownership).toMatch(/Human checkboxes are filled by the pilot sponsor/i);
    expect(ownership).toMatch(/do not invent|not by this engineering/i);
  });

  it("L-IR17-02: string/digest locks remain honesty gates; ENG-17 assessment digest frozen", () => {
    expect(ENG17_IR_STRING_LOCK_CLASS).toBe(
      "STRING_DIGEST_PACK_LOCK_NOT_OPS_REPROBE",
    );
    // Historical ENG-17 assessment evidence must stay consistent (not rewritten).
    const assessment = assertControlledPilotEvidenceConsistent(REPO);
    expect(assessment.digest).toBe(
      "38a2ed03314dd697400dc9ca1ccccf6f4c436886c94fc20edeb4787b280f0299",
    );
    expect(assessment.capabilityTip).toBe(
      "944612e66ba69ae9fc86ec8150266f7699b35a7b",
    );
    expect(CONTROLLED_PILOT_EVIDENCE_PATH).toBe(
      "docs/evidence/cri/controlled-pilot-acceptance.json",
    );

    const honesty = readRepo(
      "docs/cri/engineering-17/ir-limitations-honesty.md",
    );
    expect(honesty).toContain(ENG17_IR_STRING_LOCK_CLASS);
    expect(honesty).toMatch(/not freshness\/auth\/concurrency|not ops re-probe/i);
    expect(honesty).toContain("944612e");

    // Existing ENG-17 acceptance suite file still present as the string-lock SoT.
    expect(
      existsSync(
        path.join(REPO, "tests/unit/cri/eng17-controlled-pilot-acceptance.test.ts"),
      ),
    ).toBe(true);
    const acceptanceTest = readRepo(
      "tests/unit/cri/eng17-controlled-pilot-acceptance.test.ts",
    );
    expect(acceptanceTest).toMatch(/M1–M10|M1-M10|pins capability tip/i);
    expect(acceptanceTest).toMatch(/digest/i);
  });

  it("L-IR17-03: ENG-16 Low residuals retained under pilot constraints (no product close)", () => {
    const evidence = buildEng17IrLimitationsEvidence();
    expect(Object.keys(evidence.retainedEng16LowResiduals).sort()).toEqual(
      Object.keys(ENG17_RETAINED_ENG16_LOW_RESIDUALS).sort(),
    );
    expect(evidence.retainedEng16LowResiduals["L-OPS-01"].disposition).toBe(
      "ACCEPT_FOR_PILOT",
    );
    expect(evidence.retainedEng16LowResiduals["L-OPS-03"].disposition).toBe(
      "DEFER",
    );

    const assessment = readRepo(
      "docs/cri/engineering-17/operational-acceptance-assessment.md",
    );
    for (const id of Object.keys(ENG17_RETAINED_ENG16_LOW_RESIDUALS)) {
      expect(assessment).toContain(id);
    }
    expect(assessment).toMatch(/Accept for pilot|ACCEPT_FOR_PILOT/i);
    expect(assessment).toMatch(/single-writer/i);
    expect(assessment).not.toMatch(
      /L-OPS-01[^\n]*product remediat|L-OPS-01[^\n]*closed by product/i,
    );

    const honesty = readRepo(
      "docs/cri/engineering-17/ir-limitations-honesty.md",
    );
    expect(honesty).toContain("L-OPS-01");
    expect(honesty).toContain("L-MUT-02");
    expect(honesty).toMatch(/separately gated|separate grant/i);
  });

  it("pack documents exist with honesty status and NOT APPROVED self-check", () => {
    for (const rel of ENG17_IR_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
    }
    const honesty = readRepo(
      "docs/cri/engineering-17/ir-limitations-honesty.md",
    );
    expect(honesty).toContain(ENG17_IR_LIMITATIONS_HONESTY_STATUS);
    expect(honesty).toContain(ENG17_IR_LIMITATIONS_RETENTION_STATUS);
    expect(honesty).toContain("L-IR17-01");
    expect(honesty).toContain("L-IR17-02");
    expect(honesty).toContain("L-IR17-03");
    expect(honesty).toContain("NOT APPROVED");
    expect(honesty).not.toContain("PHASE_3_AUTHORIZED");
    expect(honesty).not.toMatch(/continuous ingestion is ready/i);
  });
});

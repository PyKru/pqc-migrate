/**
 * CRI-ENGINEERING-17 — controlled-pilot / operational acceptance criteria lock.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  CONTROLLED_PILOT_ASSESSMENT_STATUS,
  CONTROLLED_PILOT_ASSESSMENT_VERDICT,
  CONTROLLED_PILOT_CAPABILITY_TIP,
  CONTROLLED_PILOT_ENG16_VERDICT,
  CONTROLLED_PILOT_PACK_DOCUMENTS,
  CONTROLLED_PILOT_SCHEMA_VERSION,
  assertControlledPilotEvidenceConsistent,
  buildControlledPilotAcceptanceEvidence,
  controlledPilotAcceptanceDigest,
} from "../../../cri/controlled-pilot-acceptance";
import { CRI_OPS_STATUS } from "../../../cri/operational-reconciliation";
import { CRI_ENGINEERING_SLICE, CRI_SRM_SCHEMA_VERSION } from "../../../cri/types";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CRI-ENGINEERING-17 controlled-pilot operational acceptance", () => {
  it("pins capability tip, schema, and assessment status/verdict (M1–M4)", () => {
    const evidence = buildControlledPilotAcceptanceEvidence();
    expect(evidence.status).toBe(
      "CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE",
    );
    expect(evidence.status).toBe(CONTROLLED_PILOT_ASSESSMENT_STATUS);
    expect(evidence.assessmentVerdict).toBe(
      "CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS",
    );
    expect(evidence.assessmentVerdict).toBe(CONTROLLED_PILOT_ASSESSMENT_VERDICT);
    expect(evidence.capabilityTip).toBe(
      "944612e66ba69ae9fc86ec8150266f7699b35a7b",
    );
    expect(evidence.capabilityTip).toBe(CONTROLLED_PILOT_CAPABILITY_TIP);
    expect(evidence.schemaVersion).toBe("cri-srm-1.6.0");
    expect(evidence.schemaVersion).toBe(CONTROLLED_PILOT_SCHEMA_VERSION);
    expect(evidence.eng16Verdict).toBe(CONTROLLED_PILOT_ENG16_VERDICT);
  });

  it("evidence JSON matches module exports and digest (M5)", () => {
    const onDisk = assertControlledPilotEvidenceConsistent(REPO);
    expect(onDisk.digest).toBe(controlledPilotAcceptanceDigest());
    expect(onDisk.digest).toMatch(/^[a-f0-9]{64}$/);
  });

  it("pack markdown files exist with required strings (M6)", () => {
    for (const rel of CONTROLLED_PILOT_PACK_DOCUMENTS) {
      const full = path.join(REPO, rel);
      expect(existsSync(full), rel).toBe(true);
      const body = readRepo(rel);
      expect(body).toContain(CONTROLLED_PILOT_ASSESSMENT_STATUS);
      expect(body).toContain(CONTROLLED_PILOT_ASSESSMENT_VERDICT);
    }
    const ownership = readRepo(
      "docs/cri/engineering-17/ownership-and-cadence.md",
    );
    expect(ownership).toMatch(/reconcile_operator/);
    expect(ownership).toMatch(/research_reviewer/);
    expect(ownership).toMatch(/cadence/i);
    expect(ownership).toMatch(/single-writer/i);
  });

  it("preserves ENG-16 VERIFIED_WITH_LIMITATIONS (M7)", () => {
    const review = readRepo("docs/cri/engineering-16/independent-review.md");
    expect(review).toContain("VERIFIED_WITH_LIMITATIONS");
    expect(review).toContain(
      "CRI_OPERATIONAL_RECONCILIATION_INDEPENDENT_REVIEW_COMPLETE",
    );
    expect(review).toContain(CONTROLLED_PILOT_CAPABILITY_TIP);
    expect(review).not.toMatch(/\*\*High\*\*[^\n]*opened/i);
  });

  it("preserves ASSURANCE-BOUNDARY non-certification language (M8)", () => {
    const boundary = readRepo("docs/evidence/external/ASSURANCE-BOUNDARY.md");
    expect(boundary).toMatch(/not third-party certification/i);
    expect(boundary.length).toBeGreaterThan(100);
  });

  it("forbids Phase 3 auth / ingest-ready claims in ENG-17 pack (M9)", () => {
    for (const rel of CONTROLLED_PILOT_PACK_DOCUMENTS) {
      const body = readRepo(rel);
      expect(body).not.toContain("PHASE_3_AUTHORIZED");
      expect(body).not.toMatch(/continuous ingestion is ready/i);
      expect(body).not.toMatch(/\bis enterprise ready\b/i);
      expect(body).not.toMatch(/\bnow enterprise-ready\b/i);
      // Conditional language must remain explicit.
      expect(body.toLowerCase()).toMatch(/not |conditional|limitation/);
    }
    const assessment = readRepo(
      "docs/cri/engineering-17/operational-acceptance-assessment.md",
    );
    expect(assessment).toMatch(/Not accepted as/i);
    expect(assessment).toMatch(/\*\*does not\*\* authorize|does not authorize/i);
  });

  it("does not overwrite ENG-15 ops implementation status or schema slice (M10)", () => {
    expect(CRI_SRM_SCHEMA_VERSION).toBe("cri-srm-1.6.0");
    expect(CRI_ENGINEERING_SLICE).toBe("CRI-ENGINEERING-15");
    expect(CRI_OPS_STATUS).toBe(
      "CRI_OPERATIONAL_RECONCILIATION_MVP_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW",
    );
    expect(CONTROLLED_PILOT_ASSESSMENT_STATUS).not.toBe(CRI_OPS_STATUS);
  });
});

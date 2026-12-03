import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT,
  CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE,
  CONTROLLED_PILOT_ASSESSMENT_STATUS,
  CONTROLLED_PILOT_NON_CLAIMS,
  buildControlledPilotAcceptanceEvidence,
  controlledPilotAcceptanceDigest,
  assertControlledPilotEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildControlledPilotAcceptanceEvidence as fromCri,
  controlledPilotAcceptanceDigest as digestFromCri,
  CONTROLLED_PILOT_ASSESSMENT_STATUS as statusFromCri,
  assertControlledPilotEvidenceConsistent as assertFromCri,
} from "../../../cri/controlled-pilot-acceptance";
import {
  buildControlledPilotAcceptanceEvidence as fromLeaf,
  controlledPilotAcceptanceDigest as digestFromLeaf,
} from "../../../capabilities/ri/controlled-pilot-acceptance";
import {
  CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE, () => {
  it("records a reversible controlled-pilot leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.moduleId).toBe(
      "controlled-pilot-acceptance",
    );
    expect(CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.fromPath).toBe(
      "cri/controlled-pilot-acceptance.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.toPath).toBe(
      "capabilities/ri/controlled-pilot-acceptance.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.movesPerformed).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.reversible).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.expandsCri0102AssuranceClaims,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/controlled-pilot-acceptance.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "cri/controlled-pilot-acceptance.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(
      /export function buildControlledPilotAcceptanceEvidence/,
    );
    expect(leafSrc).toMatch(/not_phase_3_authorized/);
    expect(oldSrc).not.toMatch(
      /export function buildControlledPilotAcceptanceEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/controlled-pilot-acceptance["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and assessment-only non-claims", () => {
    expect(buildControlledPilotAcceptanceEvidence).toBe(fromCri);
    expect(buildControlledPilotAcceptanceEvidence).toBe(fromLeaf);
    expect(controlledPilotAcceptanceDigest).toBe(digestFromCri);
    expect(controlledPilotAcceptanceDigest).toBe(digestFromLeaf);
    expect(CONTROLLED_PILOT_ASSESSMENT_STATUS).toBe(statusFromCri);
    expect(assertControlledPilotEvidenceConsistent).toBe(assertFromCri);

    const evidence = buildControlledPilotAcceptanceEvidence();
    expect(evidence.status).toBe(CONTROLLED_PILOT_ASSESSMENT_STATUS);
    expect(CONTROLLED_PILOT_NON_CLAIMS).toContain("not_phase_3_authorized");
    expect(CONTROLLED_PILOT_NON_CLAIMS).toContain("not_cri_00_disposition");
    expect(CONTROLLED_PILOT_NON_CLAIMS).toContain("not_bench_03_04_authorized");
    const digest = controlledPilotAcceptanceDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(assertControlledPilotEvidenceConsistent(process.cwd()).digest).toBe(
      digest,
    );
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B23 tip was 434; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(434);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(6);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

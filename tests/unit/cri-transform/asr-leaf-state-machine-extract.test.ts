import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE,
  CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE,
  canTransition,
  assertTransition,
  allowedTransitions,
  CVR_CASE_STATES,
  resolutionRequiresValidation,
} from "../../../capabilities/assurance";
import {
  canTransition as FromCvr,
  assertTransition as AssertFromCvr,
  allowedTransitions as AllowedFromCvr,
  CVR_CASE_STATES as StatesFromCvr,
  resolutionRequiresValidation as ResFromCvr,
} from "../../../cvr/state-machine";
import {
  canTransition as FromLeaf,
  CVR_CASE_STATES as StatesFromLeaf,
} from "../../../capabilities/assurance/state-machine";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE, () => {
  it("records a reversible Assurance state-machine leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.moduleId).toBe(
      "state-machine",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.fromPath).toBe(
      "cvr/state-machine.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.toPath).toBe(
      "capabilities/assurance/state-machine.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.movesPerformed).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.reversible).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.weakensEvidenceIsolation,
    ).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.weakensIdentityAuth).toBe(
      false,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.rewritesAssuranceVerdicts,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/assurance/state-machine.ts",
    );
    const oldPath = path.join(process.cwd(), "cvr/state-machine.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function canTransition/);
    expect(leafSrc).toMatch(/export function assertTransition/);
    expect(oldSrc).not.toMatch(/export function canTransition/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/state-machine["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(canTransition).toBe(FromCvr);
    expect(canTransition).toBe(FromLeaf);
    expect(assertTransition).toBe(AssertFromCvr);
    expect(allowedTransitions).toBe(AllowedFromCvr);
    expect(CVR_CASE_STATES).toBe(StatesFromCvr);
    expect(CVR_CASE_STATES).toBe(StatesFromLeaf);
    expect(resolutionRequiresValidation).toBe(ResFromCvr);

    expect(canTransition("INGESTED", "UNDER_ASSESSMENT")).toBe(true);
    expect(canTransition("INGESTED", "RESOLVED")).toBe(false);
    expect(allowedTransitions("INGESTED")).toContain("UNDER_ASSESSMENT");
    expect(resolutionRequiresValidation("RESOLVED")).toBe(true);
    expect(() => assertTransition("INGESTED", "RESOLVED")).toThrow(
      /Invalid case transition/,
    );
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B57 tip was 503; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(503);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(4);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

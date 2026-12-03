import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RESILIENCE_LEAF_EXTRACT_MATURITY,
  CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE,
  assessMaturity,
  MATURITY_LABELS,
} from "../../../capabilities/resilience_posture";
import {
  assessMaturity as FromEngines,
  MATURITY_LABELS as LabelsFromEngines,
} from "../../../engines/risk/maturity";
import {
  assessMaturity as FromLeaf,
  MATURITY_LABELS as LabelsFromLeaf,
} from "../../../capabilities/resilience_posture/maturity";
import {
  CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE, () => {
  it("records a reversible Resilience maturity leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RESILIENCE_LEAF_MATURITY_SLICE).toBe(fromScanner);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.moduleId).toBe("maturity");
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.fromPath).toBe(
      "engines/risk/maturity.ts",
    );
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.toPath).toBe(
      "capabilities/resilience_posture/maturity.ts",
    );
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.status).toBe("LEAF_EXTRACT");
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.movesPerformed).toBe(true);
    expect(
      CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.massMove).toBe(false);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.reversible).toBe(true);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.impliesCertification).toBe(
      false,
    );
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.impliesProductionCutover).toBe(
      false,
    );
    expect(CRI_RESILIENCE_LEAF_EXTRACT_MATURITY.impliesHoldReopen).toBe(false);
  });

  it("hosts SoT under capabilities/resilience_posture and keeps engines path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/resilience_posture/maturity.ts",
    );
    const oldPath = path.join(process.cwd(), "engines/risk/maturity.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function assessMaturity/);
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/migration\/assessment["']/);
    expect(oldSrc).not.toMatch(/export function assessMaturity/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/resilience_posture\/maturity["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(assessMaturity).toBe(FromEngines);
    expect(assessMaturity).toBe(FromLeaf);
    expect(MATURITY_LABELS).toBe(LabelsFromEngines);
    expect(MATURITY_LABELS).toBe(LabelsFromLeaf);
    expect(MATURITY_LABELS[0]).toBe("Unknown");
    const assessment = assessMaturity({});
    expect(assessment.level).toBe(0);
    expect(assessment.disclaimer.toLowerCase()).toMatch(
      /not.*certif|proposed|never equate/i,
    );
  });

  it("records engines→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B67 tip was 516; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(516);
    const engCap = result.edgeCounts.find(
      (e) => e.from === "engines" && e.to === "capabilities",
    );
    expect((engCap?.count ?? 0)).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE,
  CRI_TRANSFORM_RESILIENCE_LEAF_RISK_ENGINE_SLICE,
  assessDiscovery,
  assessMaturity,
  parseRiskPosture,
  MATURITY_LABELS,
} from "../../../capabilities/resilience_posture";
import {
  assessMaturity as FromEngines,
  parseRiskPosture as ParseFromEngines,
  MATURITY_LABELS as LabelsFromEngines,
} from "../../../engines/risk";
import {
  assessMaturity as FromLeaf,
  parseRiskPosture as ParseFromLeaf,
  MATURITY_LABELS as LabelsFromLeaf,
} from "../../../capabilities/resilience_posture/risk-engine";
import {
  CRI_TRANSFORM_RESILIENCE_LEAF_RISK_ENGINE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RESILIENCE_LEAF_RISK_ENGINE_SLICE, () => {
  it("records a reversible Resilience risk-engine leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RESILIENCE_LEAF_RISK_ENGINE_SLICE).toBe(fromScanner);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.moduleId).toBe("risk-engine");
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.fromPath).toBe(
      "engines/risk/index.ts",
    );
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.toPath).toBe(
      "capabilities/resilience_posture/risk-engine.ts",
    );
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.status).toBe("LEAF_EXTRACT");
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.movesPerformed).toBe(true);
    expect(
      CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.massMove).toBe(false);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.reversible).toBe(true);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.impliesCertification).toBe(
      false,
    );
    expect(
      CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.impliesProductionCutover,
    ).toBe(false);
    expect(CRI_RESILIENCE_LEAF_EXTRACT_RISK_ENGINE.impliesHoldReopen).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/resilience_posture and keeps engines/risk path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/resilience_posture/risk-engine.ts",
    );
    const oldPath = path.join(process.cwd(), "engines/risk/index.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/migration\/assessment["']/);
    expect(leafSrc).toMatch(/from ["']\.\/maturity["']/);
    expect(oldSrc).not.toMatch(/from ["']\.\.\/\.\.\/migration\/assessment["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/resilience_posture\/risk-engine["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(assessMaturity).toBe(FromEngines);
    expect(assessMaturity).toBe(FromLeaf);
    expect(parseRiskPosture).toBe(ParseFromEngines);
    expect(parseRiskPosture).toBe(ParseFromLeaf);
    expect(MATURITY_LABELS).toBe(LabelsFromEngines);
    expect(MATURITY_LABELS).toBe(LabelsFromLeaf);
    expect(parseRiskPosture("elevated")).toBe("elevated");
    expect(typeof assessDiscovery).toBe("function");
    const assessment = assessMaturity({});
    expect(assessment.level).toBe(0);
    expect(assessment.disclaimer.toLowerCase()).toMatch(
      /not.*certif|proposed|never equate/i,
    );
  });

  it("records engines→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B68 tip was 516; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(516);
    const engCap = result.edgeCounts.find(
      (e) => e.from === "engines" && e.to === "capabilities",
    );
    expect((engCap?.count ?? 0)).toBeGreaterThanOrEqual(2);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

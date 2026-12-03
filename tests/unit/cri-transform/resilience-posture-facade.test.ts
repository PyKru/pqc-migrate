import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RESILIENCE_POSTURE_EXTRACTION,
  CRI_RESILIENCE_POSTURE_CAPABILITY_ID,
  CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE,
  resiliencePostureImpliesCertification,
  resiliencePostureImpliesProductionCutover,
  resiliencePostureImpliesHoldReopen,
  createRiskPostureRef,
  assessMaturity,
  MATURITY_LABELS,
  parseRiskPosture,
  assessDiscovery,
} from "../../../capabilities/resilience_posture";
import { assessMaturity as fromEngines } from "../../../engines/risk/maturity";
import { createRiskPostureRef as fromShared } from "../../../shared/domain/policy/risk-posture";
import {
  CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE, () => {
  it("establishes a non-empty capabilities/resilience_posture boundary + façade", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "capabilities/resilience_posture/boundary.ts"),
      ),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(process.cwd(), "capabilities/resilience_posture/index.ts"),
      ),
    ).toBe(true);
    expect(CRI_RESILIENCE_POSTURE_CAPABILITY_ID).toBe("resilience_posture");
    expect(CRI_RESILIENCE_POSTURE_EXTRACTION.ledgerTask).toBe("TX-P7-RES");
    // B16 façade started with no moves; B67+ reversible leaves set movesPerformed.
    expect(CRI_RESILIENCE_POSTURE_EXTRACTION.movesPerformed).toBe(true);
    expect(CRI_TRANSFORM_RESILIENCE_POSTURE_SLICE).toBe(fromScanner);
  });

  it("never implies certification, cutover, or hold reopen", () => {
    expect(resiliencePostureImpliesCertification()).toBe(false);
    expect(resiliencePostureImpliesProductionCutover()).toBe(false);
    expect(resiliencePostureImpliesHoldReopen()).toBe(false);
  });

  it("re-exports existing assess/posture SoT with same function identity", () => {
    expect(createRiskPostureRef).toBe(fromShared);
    expect(assessMaturity).toBe(fromEngines);
    expect(MATURITY_LABELS[0]).toBe("Unknown");
    expect(parseRiskPosture("elevated")).toBe("elevated");
    expect(typeof assessDiscovery).toBe("function");
    const assessment = assessMaturity({});
    expect(assessment.level).toBe(0);
    expect(assessment.disclaimer.toLowerCase()).toMatch(/not.*certif|proposed|never equate/i);
  });

  it("records capabilities→migration/shared (+ engines→capabilities after B67) without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B16 tip was 416; later slices may add more (e.g. apps→capabilities).
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(416);
    const capMigration = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "migration",
    );
    expect((capMigration?.count ?? 0)).toBeGreaterThanOrEqual(1);
    const capShared = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "shared",
    );
    expect((capShared?.count ?? 0)).toBeGreaterThanOrEqual(1);
    // B67: maturity SoT under capabilities; engines path is compat re-export.
    const engCap = result.edgeCounts.find(
      (e) => e.from === "engines" && e.to === "capabilities",
    );
    expect((engCap?.count ?? 0)).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

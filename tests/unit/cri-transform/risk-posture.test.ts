import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RISK_POSTURE_SCHEMA_VERSION,
  RISK_POSTURE_LEVELS,
  createRiskPostureRef,
  compareRiskPosture,
  mapLegacyPolicyRiskPosture,
  riskPostureImpliesHoldReopen,
  riskPostureImpliesProductionCutover,
} from "../../../shared/domain/policy/risk-posture";
import {
  createRiskPostureRef as fromCore,
  riskPostureImpliesHoldReopen as reopenFromCore,
  riskPostureImpliesProductionCutover as cutoverFromCore,
} from "../../../core/policy-engine/risk-posture";
import { createPolicyForPosture } from "../../../core/policy-engine";
import {
  CRI_TRANSFORM_RISK_POSTURE_SLICE,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RISK_POSTURE_SLICE, () => {
  it("seeds shared/domain/policy/risk-posture.ts", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "shared/domain/policy/risk-posture.ts"),
      ),
    ).toBe(true);
    expect(RISK_POSTURE_LEVELS).toEqual(["baseline", "elevated", "emergency"]);
  });

  it("creates posture refs that never reopen holds or imply cutover", () => {
    const emergency = createRiskPostureRef({
      level: "emergency",
      notes: "heightened RSA urgency messaging only",
    });
    expect(emergency.schemaVersion).toBe(CRI_RISK_POSTURE_SCHEMA_VERSION);
    expect(riskPostureImpliesHoldReopen(emergency)).toBe(false);
    expect(riskPostureImpliesProductionCutover(emergency)).toBe(false);
    expect(() => createRiskPostureRef({ level: "panic" })).toThrow(/Unknown/);
    expect(compareRiskPosture("emergency", "baseline")).toBeGreaterThan(0);
  });

  it("maps legacy PolicyRiskPosture and still drives existing policy helpers", () => {
    const mapped = mapLegacyPolicyRiskPosture("elevated");
    expect(mapped.level).toBe("elevated");
    const policy = createPolicyForPosture(mapped.level);
    expect(policy.allowExplicitDowngrade).toBe(false);
  });

  it("exposes the same helpers via core/policy-engine façade", () => {
    const p = fromCore({ level: "baseline" });
    expect(reopenFromCore(p)).toBe(false);
    expect(cutoverFromCore(p)).toBe(false);
  });

  it("records tip edge growth from core→shared risk-posture façade", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B08 tip was 371; later slices may add more →shared façades.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(371);
    const coreShared = result.edgeCounts.find(
      (e) => e.from === "core" && e.to === "shared",
    );
    expect(coreShared?.count).toBeGreaterThanOrEqual(9);
  });
});

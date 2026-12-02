import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_APPS_CLI_ENTRY,
  CRI_APPS_CLI_ENTRY_ID,
  CRI_TRANSFORM_APPS_CLI_SLICE,
  LEGACY_CLI_SOT,
  CAPABILITY_FACADE_ROUTES,
  appsCliRewritesWorkingCli,
  legacyCliRemainsSoT,
  appsCliImpliesEmptySiblingTheater,
  resolveCapabilityFacadeRoute,
  CRI_RI_CAPABILITY_ID,
  CRI_DISCOVERY_CAPABILITY_ID,
  CRI_PQM_CAPABILITY_ID,
  CRI_ASSURANCE_CAPABILITY_ID,
  CRI_RESILIENCE_POSTURE_CAPABILITY_ID,
} from "../../../apps/cli";
import {
  CRI_TRANSFORM_APPS_CLI_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_APPS_CLI_SLICE, () => {
  it("establishes a non-empty apps/cli thin entry (no empty sibling theater)", () => {
    expect(
      fs.existsSync(path.join(process.cwd(), "apps/cli/boundary.ts")),
    ).toBe(true);
    expect(fs.existsSync(path.join(process.cwd(), "apps/cli/index.ts"))).toBe(
      true,
    );
    expect(fs.existsSync(path.join(process.cwd(), "apps/api"))).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), "apps/web"))).toBe(false);
    expect(CRI_APPS_CLI_ENTRY_ID).toBe("apps/cli");
    expect(CRI_APPS_CLI_ENTRY.ledgerTask).toBe("TX-P8-APP");
    expect(CRI_APPS_CLI_ENTRY.status).toBe("THIN_ENTRY");
    expect(CRI_APPS_CLI_ENTRY.movesPerformed).toBe(false);
    expect(CRI_TRANSFORM_APPS_CLI_SLICE).toBe(fromScanner);
  });

  it("documents legacy CLI SoT and never rewrites the working CLI", () => {
    expect(LEGACY_CLI_SOT).toBe("cli/pqc-migrate.ts");
    expect(fs.existsSync(path.join(process.cwd(), LEGACY_CLI_SOT))).toBe(true);
    expect(legacyCliRemainsSoT()).toBe(true);
    expect(appsCliRewritesWorkingCli()).toBe(false);
    expect(appsCliImpliesEmptySiblingTheater()).toBe(false);
  });

  it("routes capability discovery through existing façades", () => {
    expect(resolveCapabilityFacadeRoute("ri")).toBe("capabilities/ri");
    expect(Object.keys(CAPABILITY_FACADE_ROUTES)).toEqual([
      "ri",
      "discovery",
      "pqc_migration",
      "assurance",
      "resilience_posture",
    ]);
    for (const route of Object.values(CAPABILITY_FACADE_ROUTES)) {
      expect(fs.existsSync(path.join(process.cwd(), route, "index.ts"))).toBe(
        true,
      );
    }
    expect(CRI_RI_CAPABILITY_ID).toBe("CRI-RI");
    expect(CRI_DISCOVERY_CAPABILITY_ID).toBe("CRI-Discovery");
    expect(CRI_PQM_CAPABILITY_ID).toBe("CRI-PQM");
    expect(CRI_ASSURANCE_CAPABILITY_ID).toBe("CRI-Assurance");
    expect(CRI_RESILIENCE_POSTURE_CAPABILITY_ID).toBe("resilience_posture");
  });

  it("records apps→capabilities edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B17 tip was 421; later slices may add more (e.g. cri→capabilities).
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(421);
    const appsCap = result.edgeCounts.find(
      (e) => e.from === "apps" && e.to === "capabilities",
    );
    expect(appsCap?.count).toBeGreaterThanOrEqual(5);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

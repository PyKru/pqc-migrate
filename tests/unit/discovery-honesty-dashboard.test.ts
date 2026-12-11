import { describe, expect, it } from "vitest";
import {
  DISCOVERY_HONESTY_DASHBOARD_ID,
  DISCOVERY_HONESTY_DASHBOARD_PATH,
  assertDiscoveryHonestyPanelSafe,
  buildDiscoveryPlanRequestBody,
  buildDiscoveryRiRequestBody,
  summarizeDiscoveryPlanResponse,
  summarizeDiscoveryRiResponse,
} from "../../src/lib/discovery-honesty-dashboard";

describe("discovery honesty dashboard helpers (R9)", () => {
  it("defaults plan/RI requests to discovery-lab fixture", () => {
    expect(DISCOVERY_HONESTY_DASHBOARD_ID).toBe(
      "CRI-DISCOVERY-HONESTY-DASHBOARD-01",
    );
    expect(buildDiscoveryPlanRequestBody()).toEqual({
      path: DISCOVERY_HONESTY_DASHBOARD_PATH,
      posture: "baseline",
    });
    expect(buildDiscoveryRiRequestBody()).toEqual({
      path: DISCOVERY_HONESTY_DASHBOARD_PATH,
      posture: "baseline",
    });
  });

  it("omits soft authorizeRiFeed unless caller passes exact token", () => {
    expect(buildDiscoveryRiRequestBody().authorizeRiFeed).toBeUndefined();
    expect(
      buildDiscoveryRiRequestBody({ authorizeRiFeed: "YES" }).authorizeRiFeed,
    ).toBe("YES");
  });

  it("summarizes plan response with locked non-merge / non-execution flags", () => {
    const panel = summarizeDiscoveryPlanResponse({
      honestyBanners: ["Planning ≠ execution."],
      limitations: ["no remotes"],
      goldenPathId: "CRI-DISCOVERY-PLAN-GOLDEN-PATH-01",
      mergesDualInventory: false,
      planningImpliesExecution: false,
      inventoryAssetCount: 13,
      correlatedAssetIds: Array.from({ length: 12 }, (_, i) => `a${i}`),
      planWaveCount: 12,
      riskPosture: "baseline",
      assessmentOrganizationScore: 42,
    });
    expect(panel.surface).toBe("discovery-plan");
    expect(panel.goldenPathId).toBe("CRI-DISCOVERY-PLAN-GOLDEN-PATH-01");
    expect(panel.assetCount).toBe(13);
    expect(panel.correlatedAssetCount).toBe(12);
    expect(panel.mergesDualInventory).toBe(false);
    expect(panel.planningImpliesExecution).toBe(false);
    expect(() => assertDiscoveryHonestyPanelSafe(panel)).not.toThrow();
  });

  it("summarizes RI response with quarantine locks and feed default-off", () => {
    const panel = summarizeDiscoveryRiResponse({
      honestyBanners: ["Lab RI applicability only."],
      limitations: ["not CONFIRMED"],
      bindingId: "CRI-DISCOVERY-RI-BINDING-01",
      inventoryAssetCount: 14,
      determinationCount: 14,
      sourceTrustClass: "QUARANTINED",
      riskFeedAuthorized: false,
      promotesToConfirmed: false,
      continuousIngestionReady: false,
      organizationalConfirmed: false,
      readinessClaim: null,
      goldenPathId: "CRI-DISCOVERY-PLAN-GOLDEN-PATH-01",
    });
    expect(panel.surface).toBe("discovery-ri");
    expect(panel.assetCount).toBe(14);
    expect(panel.riskFeedAuthorized).toBe(false);
    expect(panel.readinessClaim).toBeNull();
    expect(() => assertDiscoveryHonestyPanelSafe(panel)).not.toThrow();
  });

  it("assertDiscoveryHonestyPanelSafe rejects READY/CONFIRMED invent", () => {
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryPlanResponse({
          mergesDualInventory: true,
          planningImpliesExecution: false,
        }),
      ),
    ).toThrow(/invent/);
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryRiResponse({
          continuousIngestionReady: true,
          promotesToConfirmed: false,
          organizationalConfirmed: false,
          readinessClaim: null,
        }),
      ),
    ).toThrow(/invent/);
  });
});

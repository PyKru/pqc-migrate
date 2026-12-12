import { describe, expect, it } from "vitest";
import {
  DISCOVERY_HONESTY_DASHBOARD_ID,
  DISCOVERY_HONESTY_DASHBOARD_PATH,
  assertDiscoveryHonestyPanelSafe,
  buildDiscoveryPlanRequestBody,
  buildDiscoveryReassessRequestBody,
  buildDiscoveryRiRequestBody,
  noteClaimsDiscoveryPanelInvent,
  summarizeDiscoveryPlanResponse,
  summarizeDiscoveryReassessResponse,
  summarizeDiscoveryRiResponse,
} from "../../src/lib/discovery-honesty-dashboard";

describe("discovery honesty dashboard helpers (R9/R7)", () => {
  it("defaults plan/RI/reassess requests to discovery-lab fixture", () => {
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
    expect(buildDiscoveryReassessRequestBody()).toEqual({
      path: DISCOVERY_HONESTY_DASHBOARD_PATH,
      posture: "baseline",
      includeRi: false,
    });
    expect(buildDiscoveryReassessRequestBody({ includeRi: true })).toEqual({
      path: DISCOVERY_HONESTY_DASHBOARD_PATH,
      posture: "baseline",
      includeRi: true,
    });
  });

  it("omits soft authorizeRiFeed unless caller passes exact token", () => {
    expect(buildDiscoveryRiRequestBody().authorizeRiFeed).toBeUndefined();
    expect(
      buildDiscoveryRiRequestBody({ authorizeRiFeed: "YES" }).authorizeRiFeed,
    ).toBe("YES");
    expect(
      buildDiscoveryReassessRequestBody().authorizeRiFeed,
    ).toBeUndefined();
    expect(
      buildDiscoveryReassessRequestBody({ authorizeRiFeed: "YES" })
        .authorizeRiFeed,
    ).toBe("YES");
  });

  it("L-CC-BUILDER-SOFT-PASSTHRU: soft authorizeRiFeed tokens are omitted", () => {
    for (const token of ["yes", "Yes", "YEAH", " YES", "true", "1"]) {
      expect(
        buildDiscoveryRiRequestBody({ authorizeRiFeed: token }).authorizeRiFeed,
        `ri ${token}`,
      ).toBeUndefined();
      expect(
        buildDiscoveryReassessRequestBody({
          includeRi: true,
          authorizeRiFeed: token,
        }).authorizeRiFeed,
        `reassess ${token}`,
      ).toBeUndefined();
    }
    expect(
      buildDiscoveryRiRequestBody({ authorizeRiFeed: "YES" }).authorizeRiFeed,
    ).toBe("YES");
  });

  it("L-CC-YES: reassess builder can opt into exact YES with includeRi", () => {
    const defaultReassess = buildDiscoveryReassessRequestBody({
      includeRi: true,
    });
    expect(defaultReassess.includeRi).toBe(true);
    expect(defaultReassess.authorizeRiFeed).toBeUndefined();

    const yesFeed = buildDiscoveryReassessRequestBody({
      includeRi: true,
      authorizeRiFeed: "YES",
    });
    expect(yesFeed.includeRi).toBe(true);
    expect(yesFeed.authorizeRiFeed).toBe("YES");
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
      assessmentWithRiFeed: null,
      promotesToConfirmed: false,
      continuousIngestionReady: false,
      organizationalConfirmed: false,
      readinessClaim: null,
      goldenPathId: "CRI-DISCOVERY-PLAN-GOLDEN-PATH-01",
    });
    expect(panel.surface).toBe("discovery-ri");
    expect(panel.assetCount).toBe(14);
    expect(panel.riskFeedAuthorized).toBe(false);
    expect(panel.riFeedAttached).toBe(false);
    expect(panel.riFeedDisclaimer).toBeNull();
    expect(panel.readinessClaim).toBeNull();
    expect(() => assertDiscoveryHonestyPanelSafe(panel)).not.toThrow();
  });

  it("summarizes reassess response with anti-READY locks", () => {
    const panel = summarizeDiscoveryReassessResponse({
      honestyBanners: ["Local reassessment cycle only."],
      limitations: ["Not CONTINUOUS_INGESTION_READY"],
      reassessId: "CRI-DISCOVERY-REASSESS-01",
      goldenPathId: "CRI-DISCOVERY-PLAN-GOLDEN-PATH-01",
      inventoryAssetCount: 13,
      correlatedAssetIds: Array.from({ length: 12 }, (_, i) => `a${i}`),
      planWaveCount: 12,
      includeRi: true,
      riBindingId: "CRI-DISCOVERY-RI-BINDING-01",
      riskFeedAuthorized: false,
      assessmentWithRiFeed: null,
      continuousIngestionReady: false,
      reassessmentImpliesIngestionReady: false,
      organizationalConfirmed: false,
      readinessClaim: null,
      mergesDualInventory: false,
      planningImpliesExecution: false,
      forbiddenReadinessToken: "CONTINUOUS_INGESTION_READY",
    });
    expect(panel.surface).toBe("discovery-reassess");
    expect(panel.reassessId).toBe("CRI-DISCOVERY-REASSESS-01");
    expect(panel.includeRi).toBe(true);
    expect(panel.riskFeedAuthorized).toBe(false);
    expect(panel.riFeedAttached).toBe(false);
    expect(panel.riFeedDisclaimer).toBeNull();
    expect(panel.continuousIngestionReady).toBe(false);
    expect(panel.reassessmentImpliesIngestionReady).toBe(false);
    expect(() => assertDiscoveryHonestyPanelSafe(panel)).not.toThrow();
  });

  it("summarizes authorized YES feed as invent-safe panel (L-CC-YES / L-FEED-BODY)", () => {
    const panel = summarizeDiscoveryReassessResponse({
      honestyBanners: ["Local reassessment cycle only."],
      limitations: ["Not CONTINUOUS_INGESTION_READY"],
      reassessId: "CRI-DISCOVERY-REASSESS-01",
      goldenPathId: "CRI-DISCOVERY-PLAN-GOLDEN-PATH-01",
      inventoryAssetCount: 13,
      correlatedAssetIds: Array.from({ length: 12 }, (_, i) => `a${i}`),
      planWaveCount: 12,
      includeRi: true,
      riBindingId: "CRI-DISCOVERY-RI-BINDING-01",
      riskFeedAuthorized: true,
      assessmentWithRiFeed: {
        disclaimer:
          "RI applicability annotations were operator-authorized for display only; they do not declare production vulnerabilities, org CONFIRMED exposure, or CONTINUOUS_INGESTION_READY.",
      },
      continuousIngestionReady: false,
      reassessmentImpliesIngestionReady: false,
      organizationalConfirmed: false,
      readinessClaim: null,
      mergesDualInventory: false,
      planningImpliesExecution: false,
      forbiddenReadinessToken: "CONTINUOUS_INGESTION_READY",
    });
    expect(panel.riskFeedAuthorized).toBe(true);
    expect(panel.riFeedAttached).toBe(true);
    expect(panel.riFeedDisclaimer).toMatch(/display only/i);
    expect(panel.continuousIngestionReady).toBe(false);
    expect(panel.organizationalConfirmed).toBe(false);
    expect(panel.readinessClaim).toBeNull();
    expect(() => assertDiscoveryHonestyPanelSafe(panel)).not.toThrow();
  });

  it("summarizes RI YES feed as invent-safe panel (L-CC-YES RI parity)", () => {
    const panel = summarizeDiscoveryRiResponse({
      honestyBanners: ["Lab RI applicability only."],
      limitations: ["not CONFIRMED"],
      bindingId: "CRI-DISCOVERY-RI-BINDING-01",
      inventoryAssetCount: 14,
      determinationCount: 14,
      sourceTrustClass: "QUARANTINED",
      riskFeedAuthorized: true,
      assessmentWithRiFeed: {
        disclaimer:
          "RI applicability annotations were operator-authorized for display only; they do not declare production vulnerabilities, org CONFIRMED exposure, or CONTINUOUS_INGESTION_READY.",
      },
      promotesToConfirmed: false,
      continuousIngestionReady: false,
      organizationalConfirmed: false,
      readinessClaim: null,
      goldenPathId: "CRI-DISCOVERY-PLAN-GOLDEN-PATH-01",
    });
    expect(panel.riskFeedAuthorized).toBe(true);
    expect(panel.riFeedAttached).toBe(true);
    expect(panel.riFeedDisclaimer).toMatch(/display only/i);
    expect(panel.promotesToConfirmed).toBe(false);
    expect(panel.continuousIngestionReady).toBe(false);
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
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryReassessResponse({
          continuousIngestionReady: true,
          reassessmentImpliesIngestionReady: false,
          organizationalConfirmed: false,
          readinessClaim: null,
          mergesDualInventory: false,
          planningImpliesExecution: false,
        }),
      ),
    ).toThrow(/invent/);
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryReassessResponse({
          continuousIngestionReady: false,
          reassessmentImpliesIngestionReady: true,
          organizationalConfirmed: false,
          readinessClaim: null,
          mergesDualInventory: false,
          planningImpliesExecution: false,
        }),
      ),
    ).toThrow(/invent/);
  });

  it("L-CC-FEED-AUTH-DESYNC: feed attached without YES authorization fails closed", () => {
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryReassessResponse({
          includeRi: true,
          riskFeedAuthorized: false,
          assessmentWithRiFeed: {
            disclaimer: "display only — no READY invent",
          },
          continuousIngestionReady: false,
          reassessmentImpliesIngestionReady: false,
          organizationalConfirmed: false,
          readinessClaim: null,
          mergesDualInventory: false,
          planningImpliesExecution: false,
        }),
      ),
    ).toThrow(/riFeedAttached requires riskFeedAuthorized/i);
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryRiResponse({
          riskFeedAuthorized: false,
          assessmentWithRiFeed: {
            disclaimer: "display only — no READY invent",
          },
          promotesToConfirmed: false,
          continuousIngestionReady: false,
          organizationalConfirmed: false,
          readinessClaim: null,
        }),
      ),
    ).toThrow(/riFeedAttached requires riskFeedAuthorized/i);
  });

  it("L-CC-YES-INVENT-FEED-SUITE: invent+feed READY composition still throws", () => {
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryReassessResponse({
          includeRi: true,
          riskFeedAuthorized: true,
          assessmentWithRiFeed: {
            disclaimer: "display only — no READY invent",
          },
          continuousIngestionReady: true,
          reassessmentImpliesIngestionReady: false,
          organizationalConfirmed: false,
          readinessClaim: null,
          mergesDualInventory: false,
          planningImpliesExecution: false,
        }),
      ),
    ).toThrow(/invent/i);
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryReassessResponse({
          includeRi: true,
          riskFeedAuthorized: true,
          assessmentWithRiFeed: {
            disclaimer: "display only — no READY invent",
          },
          continuousIngestionReady: false,
          reassessmentImpliesIngestionReady: true,
          organizationalConfirmed: false,
          readinessClaim: null,
          mergesDualInventory: false,
          planningImpliesExecution: false,
        }),
      ),
    ).toThrow(/invent/i);
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryRiResponse({
          riskFeedAuthorized: true,
          assessmentWithRiFeed: {
            disclaimer: "display only — no READY invent",
          },
          promotesToConfirmed: false,
          continuousIngestionReady: true,
          organizationalConfirmed: false,
          readinessClaim: null,
        }),
      ),
    ).toThrow(/invent/i);
  });

  it("L-DISC-PANEL-BANNER-UNCHECKED: banner/limitation/disclaimer text invent throws", () => {
    const inventRows = [
      "CONTINUOUS_INGESTION_READY",
      "This surface is CONTINUOUS_INGESTION_READY",
      "org CONFIRMED",
      "organizational CONFIRMED",
      "promotes to CONFIRMED",
      "Planning equals execution",
      "Planning implies execution",
      "Merges Model A/B inventories",
      "merges dual inventories",
      "Live Kubernetes API inventory",
      "negotiated handshake observed",
      "runtime cryptographic use confirmed",
      "DIRECTLY_OBSERVED runtime use",
      "production orchestration complete",
      "reassessment implies continuous ingestion ready",
    ];
    for (const row of inventRows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        `banner ${row}`,
      ).toThrow(/invent text/i);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: ["Planning ≠ execution."],
            limitations: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        `limitation ${row}`,
      ).toThrow(/invent text/i);
    }
    expect(() =>
      assertDiscoveryHonestyPanelSafe(
        summarizeDiscoveryRiResponse({
          honestyBanners: ["Lab RI applicability only."],
          riskFeedAuthorized: true,
          assessmentWithRiFeed: {
            disclaimer: "RI feed confirms CONTINUOUS_INGESTION_READY",
          },
          promotesToConfirmed: false,
          continuousIngestionReady: false,
          organizationalConfirmed: false,
          readinessClaim: null,
        }),
      ),
    ).toThrow(/invent text/i);
    // Honest denial forms clear.
    expect(
      noteClaimsDiscoveryPanelInvent("Not CONTINUOUS_INGESTION_READY"),
    ).toBe(false);
    expect(noteClaimsDiscoveryPanelInvent("never org CONFIRMED")).toBe(false);
    expect(
      noteClaimsDiscoveryPanelInvent(
        "RI applicability annotations were operator-authorized for display only; they do not declare production vulnerabilities, org CONFIRMED exposure, or CONTINUOUS_INGESTION_READY.",
      ),
    ).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-1: prose READY/CONFIRMED paraphrases invent", () => {
    const rows = [
      "continuous ingestion is ready",
      "CONFIRMED by org",
      "organizationally CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent("never continuous ingestion is ready"),
    ).toBe(false);
    expect(noteClaimsDiscoveryPanelInvent("not CONFIRMED by org")).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-2: continuous ingestion ready (now) invent", () => {
    const rows = [
      "continuous ingestion ready",
      "continuous ingestion ready now",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent("never continuous ingestion ready"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryPanelInvent("not continuous ingestion ready now"),
    ).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-3: continuous ingestion readiness now invent", () => {
    const rows = ["continuous ingestion readiness now"];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent("never continuous ingestion readiness now"),
    ).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-4: readiness already · readiness is now invent", () => {
    const rows = [
      "continuous ingestion readiness already",
      "continuous ingestion readiness is now",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent(
        "never continuous ingestion readiness already",
      ),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryPanelInvent(
        "not continuous ingestion readiness is now",
      ),
    ).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-5: readiness remains/still/forever/confirmed invent", () => {
    const rows = [
      "continuous ingestion readiness remains",
      "continuous ingestion readiness still",
      "continuous ingestion readiness forever",
      "continuous ingestion readiness confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent(
        "never continuous ingestion readiness remains",
      ),
    ).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-6: becomes/stays/must be/proves/will be/got confirmed", () => {
    const rows = [
      "continuous ingestion readiness becomes confirmed",
      "continuous ingestion readiness stays confirmed",
      "continuous ingestion readiness must be confirmed",
      "continuous ingestion readiness proves confirmed",
      "continuous ingestion readiness will be confirmed",
      "continuous ingestion readiness got confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent(
        "never continuous ingestion readiness stays confirmed",
      ),
    ).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-7: turns into/will remain/is sure to be/has become/shall be confirmed", () => {
    const rows = [
      "continuous ingestion readiness turns into confirmed",
      "continuous ingestion readiness will remain confirmed",
      "continuous ingestion readiness is sure to be confirmed",
      "continuous ingestion readiness has become confirmed",
      "continuous ingestion readiness shall be confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent(
        "never continuous ingestion readiness will remain confirmed",
      ),
    ).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-8: ends up/proves to be/will stay/is bound to be confirmed", () => {
    const rows = [
      "continuous ingestion readiness ends up confirmed",
      "continuous ingestion readiness proves to be confirmed",
      "continuous ingestion readiness will stay confirmed",
      "continuous ingestion readiness is bound to be confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent(
        "never continuous ingestion readiness will stay confirmed",
      ),
    ).toBe(false);
  });

  it("L-DISC-PANEL-VOCAB-NEARMISS-9: comes out/turns out/finishes as/shall stay confirmed", () => {
    const rows = [
      "continuous ingestion readiness comes out confirmed",
      "continuous ingestion readiness turns out confirmed",
      "continuous ingestion readiness finishes as confirmed",
      "continuous ingestion readiness shall stay confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryPanelInvent(row), row).toBe(true);
      expect(() =>
        assertDiscoveryHonestyPanelSafe(
          summarizeDiscoveryPlanResponse({
            honestyBanners: [row],
            mergesDualInventory: false,
            planningImpliesExecution: false,
          }),
        ),
        row,
      ).toThrow(/invent text/i);
    }
    expect(
      noteClaimsDiscoveryPanelInvent(
        "never continuous ingestion readiness shall stay confirmed",
      ),
    ).toBe(false);
  });
});

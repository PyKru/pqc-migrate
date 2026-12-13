/**
 * TRANSFORM-05 WP-RISK-11 — thin RSA-urgency retention under mission bump.
 */
import { describe, expect, it } from "vitest";
import { RISK_POSTURE_BANNERS } from "../../capabilities/pqc_migration/assessment";
import {
  assertRsaUrgencyBannerHonesty,
  assertRsaUrgencyReportHonestyFloor,
  assertHistoricalPlaybookHonestyFloor,
  assertCustodyRealismHonestyFloor,
  assertPurePqDestinationHonestyFloor,
  verifyMaturityExitClaims,
} from "../../core/security-assessment/maturity-exit-claims";

describe("TRANSFORM-05 RSA-urgency thin retention", () => {
  it("keeps banner/report/historical/custody/pure-PQ floors green", () => {
    expect(assertRsaUrgencyBannerHonesty(RISK_POSTURE_BANNERS)).toBe(true);
    expect(assertRsaUrgencyReportHonestyFloor(RISK_POSTURE_BANNERS)).toBe(true);
    expect(assertHistoricalPlaybookHonestyFloor()).toBe(true);
    expect(assertCustodyRealismHonestyFloor()).toBe(true);
    expect(assertPurePqDestinationHonestyFloor()).toBe(true);
  });

  it("mission remains TRANSFORM-05 with Met seals hard-false", async () => {
    const report = await verifyMaturityExitClaims();
    expect(report.mission).toBe("CRI-ENTERPRISE-TRANSFORM-05");
    expect(report.claimsExit5Met).toBe(false);
    expect(report.claimsExit6Met).toBe(false);
    expect(report.claimsAllSixExitsMet).toBe(false);
  });
});

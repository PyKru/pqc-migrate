import { describe, expect, it } from "vitest";
import path from "node:path";
import { discoverCryptoEstate } from "../../migration/discovery";
import { assessEncryptedData } from "../../migration/discovery/encrypted-data";
import {
  assessDiscovery,
  parseRiskPosture,
  RISK_POSTURE_BANNERS,
  isLongLivedRsaWrap,
} from "../../migration/assessment";
import {
  buildFoundationReportBundle,
  renderFoundationReport,
} from "../../core/reporting/discovery-report";
import {
  assertRsaUrgencyReportRenderHonesty,
  claimsFleetCutoverOrExit5MetInvent,
  claimsOpsSoakCompleteInvent,
} from "../../core/security-assessment/maturity-exit-claims";
import { assessMaturity } from "../../engines/risk/maturity";
import { assessEnterpriseEstate } from "../../migration/estate/assess-enterprise";

const root = path.resolve(__dirname, "../..");
const estate = path.join(root, "examples/enterprise-estate");

describe("Wave 1 RSA urgency posture", () => {
  it("parses postures and rejects unknown values", () => {
    expect(parseRiskPosture(undefined)).toBe("baseline");
    expect(parseRiskPosture("baseline")).toBe("baseline");
    expect(parseRiskPosture("elevated")).toBe("elevated");
    expect(parseRiskPosture("emergency")).toBe("emergency");
    expect(() => parseRiskPosture("panic")).toThrow(/Invalid --posture/);
  });

  it("banners state posture is operator-selected and never claim RSA-2048 is broken today", () => {
    for (const posture of ["baseline", "elevated", "emergency"] as const) {
      const banner = RISK_POSTURE_BANNERS[posture];
      expect(banner.toLowerCase()).toMatch(/operator-selected/);
      expect(banner.toLowerCase()).not.toMatch(
        /rsa-2048 is (classically )?broken today/,
      );
    }
    expect(RISK_POSTURE_BANNERS.elevated).toMatch(/not a claim that RSA-2048 is broken/i);
    expect(RISK_POSTURE_BANNERS.emergency).toMatch(
      /not a claim that RSA-2048 is broken/i,
    );
    expect(RISK_POSTURE_BANNERS.emergency).toMatch(/independently/i);
  });

  it("defaults to baseline with zero urgency boost and honest disclaimer", async () => {
    const discovery = await discoverCryptoEstate(estate, { deep: true });
    const encrypted = await assessEncryptedData(estate);
    const assessment = assessDiscovery(discovery, undefined, encrypted);
    expect(assessment.riskPosture).toBe("baseline");
    expect(assessment.postureBanner).toBe(RISK_POSTURE_BANNERS.baseline);
    expect(assessment.disclaimer).toMatch(/does not claim RSA-2048 is classically broken today/i);
    expect(assessment.rsaUrgency.title).toBe(
      "What changes if classical RSA pressure rises",
    );
    expect(assessment.rsaUrgency.postureOperatorSelected).toBe(true);
    expect(assessment.rsaUrgency.first72HourActions.length).toBeGreaterThanOrEqual(4);
    expect(assessment.assets.every((a) => (a.factors.rsaUrgencyBoost ?? 0) === 0)).toBe(
      true,
    );
    const rendered = JSON.stringify(assessment).toLowerCase();
    // Affirmative break claims are forbidden; negated disclaimers are required.
    expect(rendered).not.toMatch(
      /(?<!not (a claim that |evidence that |claim )?)rsa-2048 is (classically )?broken today/,
    );
    expect(rendered).toMatch(/does not claim rsa-2048 is classically broken today/);
  });

  it("raises RSA-2048 wrap and classical TLS ranks under elevated vs baseline", async () => {
    const discovery = await discoverCryptoEstate(estate, { deep: true });
    const encrypted = await assessEncryptedData(estate);
    const baseline = assessDiscovery(discovery, undefined, encrypted, {
      riskPosture: "baseline",
    });
    const elevated = assessDiscovery(discovery, undefined, encrypted, {
      riskPosture: "elevated",
    });

    expect(elevated.riskPosture).toBe("elevated");
    expect(elevated.postureBanner).toContain("operator-selected");

    const byId = new Map(discovery.dependencies.map((d) => [d.id, d]));
    const wrapIds = discovery.dependencies
      .filter(isLongLivedRsaWrap)
      .map((d) => d.id);
    expect(wrapIds.length).toBeGreaterThan(0);

    const baselineSeq = new Map(
      baseline.assets.map((a) => [a.dependencyId, a.recommendedSequence]),
    );
    const elevatedById = new Map(
      elevated.assets.map((a) => [a.dependencyId, a]),
    );

    let improvedWrap = false;
    for (const id of wrapIds) {
      const elev = elevatedById.get(id);
      expect(elev).toBeTruthy();
      expect(elev!.factors.rsaUrgencyBoost ?? 0).toBeGreaterThan(0);
      if ((elev!.recommendedSequence ?? 99) < (baselineSeq.get(id) ?? 99)) {
        improvedWrap = true;
      }
    }
    expect(improvedWrap).toBe(true);

    const tlsElevated = elevated.assets.filter((a) => {
      const dep = byId.get(a.dependencyId);
      return (
        dep &&
        (dep.purpose === "tls" || dep.purpose === "certificate-auth") &&
        /RSA/i.test(dep.algorithm)
      );
    });
    expect(tlsElevated.some((a) => (a.factors.rsaUrgencyBoost ?? 0) > 0)).toBe(
      true,
    );

    expect(elevated.organizationScore).toBeGreaterThanOrEqual(
      baseline.organizationScore,
    );
  });

  it("emergency boosts RSA signature/auth and wraps above baseline", async () => {
    const discovery = await discoverCryptoEstate(estate, { deep: true });
    const encrypted = await assessEncryptedData(estate);
    const baseline = assessDiscovery(discovery, undefined, encrypted, {
      riskPosture: "baseline",
    });
    const emergency = assessDiscovery(discovery, undefined, encrypted, {
      riskPosture: "emergency",
    });

    expect(emergency.riskPosture).toBe("emergency");
    expect(emergency.postureBanner).toMatch(/Verify external cryptanalysis evidence/i);

    const boosted = emergency.assets.filter(
      (a) => (a.factors.rsaUrgencyBoost ?? 0) > 0,
    );
    expect(boosted.length).toBeGreaterThan(0);

    const baselineScore = new Map(
      baseline.assets.map((a) => [a.dependencyId, a.score]),
    );
    expect(
      boosted.every(
        (a) => a.score >= (baselineScore.get(a.dependencyId) ?? 0),
      ),
    ).toBe(true);

    expect(emergency.rsaUrgency.topAssets.length).toBeGreaterThan(0);
    expect(emergency.rsaUrgency.topAssets.length).toBeLessThanOrEqual(10);
    expect(emergency.rsaUrgency.inventory.rsaTotal).toBeGreaterThan(0);
  });

  it("HTML/JSON/CSV reports include posture banner and executive briefing", async () => {
    const discovery = await discoverCryptoEstate("./examples/sample-estate");
    const assessment = assessDiscovery(discovery, undefined, undefined, {
      riskPosture: "elevated",
    });
    const maturity = assessMaturity({ discovery, assessment });
    const bundle = buildFoundationReportBundle({
      discovery,
      assessment,
      maturity,
    });
    expect(bundle.riskPosture).toBe("elevated");
    expect(bundle.postureBanner).toContain("operator-selected");

    const html = renderFoundationReport(bundle, "html");
    expect(html).toContain("What changes if classical RSA pressure rises");
    expect(html).toContain("Posture is operator-selected");
    expect(html).toContain("Recommended first 72-hour actions");
    expect(html.toLowerCase()).not.toMatch(
      /\bis rsa-2048 (classically )?broken\b/,
    );
    expect(html.toLowerCase()).toMatch(/not a claim that rsa-2048 is broken/);

    const json = renderFoundationReport(bundle, "json");
    const parsed = JSON.parse(json) as {
      assessment: { riskPosture: string; rsaUrgency: { title: string } };
    };
    expect(parsed.assessment.riskPosture).toBe("elevated");
    expect(parsed.assessment.rsaUrgency.title).toContain(
      "classical RSA pressure",
    );

    const csv = renderFoundationReport(bundle, "csv");
    expect(csv).toMatch(/# postureBanner:/);
    expect(csv).toContain("riskPosture");
    expect(csv).toContain("elevated");
  });

  it("emergency foundation report HTML/CSV/JSON locks banner honesty (CYCLE-009)", async () => {
    const discovery = await discoverCryptoEstate("./examples/sample-estate");
    const assessment = assessDiscovery(discovery, undefined, undefined, {
      riskPosture: "emergency",
    });
    const maturity = assessMaturity({ discovery, assessment });
    const bundle = buildFoundationReportBundle({
      discovery,
      assessment,
      maturity,
    });
    expect(bundle.riskPosture).toBe("emergency");
    expect(bundle.postureBanner).toBe(RISK_POSTURE_BANNERS.emergency);
    expect(bundle.postureBanner).toMatch(/not a claim that RSA-2048 is broken/i);
    expect(bundle.postureBanner).toMatch(/independently/i);
    expect(bundle.postureBanner).toMatch(/operator-selected/i);
    expect(assessment.disclaimer).toMatch(
      /does not claim RSA-2048 is classically broken today/i,
    );

    const html = renderFoundationReport(bundle, "html");
    expect(html).toContain("What changes if classical RSA pressure rises");
    expect(html).toContain("Recommended first 72-hour actions");
    expect(html).toMatch(/not a claim that RSA-2048 is broken/i);
    expect(html).toMatch(/independently/i);
    expect(html).toMatch(/operator-selected/i);
    expect(html.toLowerCase()).not.toMatch(
      /\bis rsa-2048 (classically )?broken\b/,
    );
    expect(claimsOpsSoakCompleteInvent(html)).toBe(false);
    expect(claimsFleetCutoverOrExit5MetInvent(html)).toBe(false);

    const json = renderFoundationReport(bundle, "json");
    const parsed = JSON.parse(json) as {
      assessment: {
        riskPosture: string;
        disclaimer?: string;
        rsaUrgency: { title: string; disclaimer?: string };
      };
    };
    expect(parsed.assessment.riskPosture).toBe("emergency");
    expect(parsed.assessment.rsaUrgency.title).toContain(
      "classical RSA pressure",
    );
    expect(
      parsed.assessment.disclaimer ?? parsed.assessment.rsaUrgency.disclaimer,
    ).toMatch(/does not claim RSA-2048 is classically broken today/i);

    const csv = renderFoundationReport(bundle, "csv");
    expect(csv).toMatch(/# postureBanner:/);
    expect(csv).toMatch(/not a claim that RSA-2048 is broken/i);
    expect(csv).toMatch(/independently/i);
    expect(csv).toContain("riskPosture");
    expect(csv).toContain("emergency");
  });

  it("live renderFoundationReport passes report honesty assert for all postures (CYCLE-011)", async () => {
    const discovery = await discoverCryptoEstate("./examples/sample-estate");
    for (const posture of ["baseline", "elevated", "emergency"] as const) {
      const assessment = assessDiscovery(discovery, undefined, undefined, {
        riskPosture: posture,
      });
      const maturity = assessMaturity({ discovery, assessment });
      const bundle = buildFoundationReportBundle({
        discovery,
        assessment,
        maturity,
      });
      expect(bundle.postureBanner).toBe(RISK_POSTURE_BANNERS[posture]);
      const html = renderFoundationReport(bundle, "html");
      const csv = renderFoundationReport(bundle, "csv");
      expect(html).toMatch(/not cryptographic proof of a classical RSA break/i);
      expect(
        assertRsaUrgencyReportRenderHonesty({
          posture,
          postureBanner: bundle.postureBanner,
          html,
          csv,
        }),
        `${posture} live render must pass report honesty assert`,
      ).toBe(true);
    }
  });

  it("enterprise estate assess emits posture-aware priorities under elevated", async () => {
    const baseline = await assessEnterpriseEstate(estate, {
      riskPosture: "baseline",
    });
    const elevated = await assessEnterpriseEstate(estate, {
      riskPosture: "elevated",
    });
    expect(baseline.coherent).toBe(true);
    expect(elevated.coherent).toBe(true);
    expect(elevated.riskPosture).toBe("elevated");
    expect(elevated.rsaUrgency.inventory.longRetentionEnvelopes).toBeGreaterThan(
      0,
    );

    const report = JSON.parse(elevated.reportJson) as {
      riskPosture: string;
      postureBanner: string;
      assessment: {
        assets: Array<{
          dependencyId: string;
          score: number;
          factors: { rsaUrgencyBoost?: number };
        }>;
      };
    };
    expect(report.riskPosture).toBe("elevated");
    expect(report.postureBanner.toLowerCase()).toContain("operator-selected");
    expect(
      report.assessment.assets.some((a) => (a.factors.rsaUrgencyBoost ?? 0) > 0),
    ).toBe(true);
    expect(elevated.organizationScore).toBeGreaterThanOrEqual(
      baseline.organizationScore,
    );
  });
});

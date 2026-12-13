/**
 * CRI-CLOUD-KMS-HONESTY-01 — R10 cloud-kms mock≠live / LocalStack≠prod honesty.
 * CRI-CLOUD-KMS-HONESTY-FLOOR-01 — maturity tip-floor shared assert wire.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CRI_CLOUD_KMS_HONESTY_ID,
  CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE,
  CLOUD_KMS_MOCK_NOT_LIVE_NOTE,
  CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE,
  assertCloudKmsHonesty,
  cloudKmsHonestyBanners,
  noteClaimsCloudKmsInvent,
  noteHasHonestyNegation,
} from "../../core/providers/cloud-kms-honesty";
import { cloudKmsTrackStatus } from "../../core/providers/cloud-kms-adapter";
import { custodyStatusReport } from "../../core/providers/custody-status";
import { runCloudKmsSoakHarness } from "../../core/providers/cloud-kms-soak-harness";
import { assertCloudKmsHonestyFloor } from "../../core/security-assessment/maturity-exit-claims";

describe("Cloud KMS honesty (R10)", () => {
  it("maturity tip floor locks live SoT + invent fail-closed", () => {
    expect(assertCloudKmsHonestyFloor()).toBe(true);
  });

  const prev: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const k of [
      "PQC_CLOUD_KMS_PROVIDER",
      "PQC_CLOUD_KMS_ENDPOINT",
      "PQC_CLOUD_KMS_KEY_ID",
      "PQC_KMS_STORE_DIR",
    ]) {
      prev[k] = process.env[k];
    }
    process.env.PQC_CLOUD_KMS_PROVIDER = "mock";
    delete process.env.PQC_CLOUD_KMS_ENDPOINT;
    process.env.PQC_KMS_STORE_DIR = mkdtempSync(
      path.join(tmpdir(), "cloud-kms-honesty-"),
    );
  });

  afterEach(() => {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it("exports shared notes and banners", () => {
    expect(CRI_CLOUD_KMS_HONESTY_ID).toBe("CRI-CLOUD-KMS-HONESTY-01");
    expect(CLOUD_KMS_MOCK_NOT_LIVE_NOTE).toMatch(/not LIVE-SERVICE-VERIFIED/i);
    expect(CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE).toMatch(/≠ customer AWS/i);
    expect(CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE).toMatch(/not a whole-product FIPS/i);
    expect(cloudKmsHonestyBanners().join("\n")).toMatch(/cloud-kms-mock/i);
    expect(
      cloudKmsHonestyBanners({ localStack: true }).join("\n"),
    ).toMatch(/LocalStack/i);
    // L-BANNER-AWS / L-BANNER-AWS-SUITE-LOCK: assert note-identity omit of
    // mock≠live + LocalStack≠prod (FIPS note may mention LocalStack).
    const awsBanners = cloudKmsHonestyBanners({ backend: "aws" });
    expect(awsBanners).toContain(CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE);
    expect(awsBanners).not.toContain(CLOUD_KMS_MOCK_NOT_LIVE_NOTE);
    expect(awsBanners).not.toContain(CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE);
    const awsLocalStack = cloudKmsHonestyBanners({
      backend: "aws",
      localStack: true,
    });
    expect(awsLocalStack).toContain(CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE);
    expect(awsLocalStack).toContain(CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE);
    expect(awsLocalStack).not.toContain(CLOUD_KMS_MOCK_NOT_LIVE_NOTE);
  });

  it("custody cloudKms path never invents live/FIPS/GATE", () => {
    const report = custodyStatusReport();
    expect(report.cloudKms.backend).toBe("mock");
    expect(report.cloudKms.live).toBe(false);
    expect(report.cloudKms.liveServiceVerified).toBe(false);
    expect(report.cloudKms.gatePromoted).toBe(false);
    expect(report.cloudKms.wholeProductFips1403Claimed).toBe(false);
    expect(report.cloudKms.promotionEligible).toBe(false);
    expect(
      report.cloudKms.notes.some((n) => n.includes(CLOUD_KMS_MOCK_NOT_LIVE_NOTE)),
    ).toBe(true);
    expect(report.fipsPosture.wholeProductFips1403Claimed).toBe(false);
    expect(report.certTlsPolicy.autoReplaceProductionCerts).toBe(false);
  });

  it("track status surfaces honesty banners without LIVE invent", async () => {
    const status = await cloudKmsTrackStatus();
    expect(status.backend).toBe("mock");
    expect(status.liveIntegration).toBe(false);
    expect(status.liveServiceVerified).toBe(false);
    expect(status.gatePromoted).toBe(false);
    expect(status.wholeProductFips1403Claimed).toBe(false);
    expect(status.honestyId).toBe(CRI_CLOUD_KMS_HONESTY_ID);
    expect(status.honestyBanners.join("\n")).toMatch(/not LIVE-SERVICE-VERIFIED/i);
  });

  it("fixture-mock soak stays promotion-ineligible and assert-clean", async () => {
    const report = await runCloudKmsSoakHarness({
      fixtureMock: true,
      iterations: 2,
      aliasPrefix: "honesty-fixture",
    });
    expect(report.mode).toBe("fixture-mock");
    expect(report.live).toBe(false);
    expect(report.promotionEligible).toBe(false);
    expect(report.gatePromoted).toBe(false);
    expect(report.liveServiceVerified).toBe(false);
    expect(report.honestyId).toBe(CRI_CLOUD_KMS_HONESTY_ID);
    expect(report.honesty).toMatch(/Not LIVE-SERVICE-VERIFIED/i);
    expect(() =>
      assertCloudKmsHonesty({
        backend: report.backend,
        provider: "cloud-kms-mock",
        live: report.live,
        mode: report.mode,
        promotionEligible: report.promotionEligible,
        gatePromoted: report.gatePromoted,
        wholeProductFips1403Claimed: report.wholeProductFips1403Claimed,
        liveServiceVerified: report.liveServiceVerified,
        honesty: report.honesty,
      }),
    ).not.toThrow();
  });

  it("assertCloudKmsHonesty rejects live/FIPS/GATE invent", () => {
    expect(() =>
      assertCloudKmsHonesty({
        backend: "mock",
        live: true,
        promotionEligible: false,
        gatePromoted: false,
        wholeProductFips1403Claimed: false,
        liveServiceVerified: false,
      }),
    ).toThrow(/live:false/i);
    expect(() =>
      assertCloudKmsHonesty({
        mode: "fixture-mock",
        live: false,
        promotionEligible: true,
        gatePromoted: false,
        wholeProductFips1403Claimed: false,
        liveServiceVerified: false,
      }),
    ).toThrow(/promotionEligible/i);
    expect(() =>
      assertCloudKmsHonesty({
        wholeProductFips1403Claimed: true,
      }),
    ).toThrow(/wholeProductFips1403Claimed/i);
    expect(() =>
      assertCloudKmsHonesty({
        gatePromoted: true,
      }),
    ).toThrow(/gatePromoted/i);
    expect(() =>
      assertCloudKmsHonesty({
        backend: "mock",
        live: false,
        promotionEligible: false,
        gatePromoted: false,
        wholeProductFips1403Claimed: false,
        liveServiceVerified: true,
      }),
    ).toThrow(/liveServiceVerified|LIVE-SERVICE-VERIFIED/i);
  });

  it("L-CLOUD-KMS-ASSERT-SOFT-OMIT: empty/identity surfaces fail closed", () => {
    expect(() => assertCloudKmsHonesty({})).toThrow(/soft-omits invent flags/i);
    expect(() => assertCloudKmsHonesty({ backend: "mock" })).toThrow(
      /soft-omits invent flags/i,
    );
  });

  it("L-LIVE-VERIFIED-AWS: aws/live cannot invent liveServiceVerified", () => {
    expect(() =>
      assertCloudKmsHonesty({
        backend: "aws",
        mode: "live",
        live: true,
        liveServiceVerified: true,
        gatePromoted: false,
        wholeProductFips1403Claimed: false,
      }),
    ).toThrow(/liveServiceVerified/i);
    expect(() =>
      assertCloudKmsHonesty({
        backend: "aws",
        mode: "live",
        localStack: true,
        liveServiceVerified: true,
        gatePromoted: false,
        wholeProductFips1403Claimed: false,
      }),
    ).toThrow(/liveServiceVerified/i);
    expect(() =>
      assertCloudKmsHonesty({
        backend: "aws",
        mode: "live",
        live: true,
        liveServiceVerified: false,
        gatePromoted: false,
        wholeProductFips1403Claimed: false,
      }),
    ).not.toThrow();
  });

  it("L-NOTE-NEQ: honest ≠ / != / not LocalStack notes are not invent", () => {
    expect(noteHasHonestyNegation("LocalStack ≠ production AWS")).toBe(true);
    expect(noteHasHonestyNegation("LocalStack != production AWS")).toBe(true);
    expect(noteHasHonestyNegation("LocalStack is not production AWS")).toBe(
      true,
    );
    expect(noteClaimsCloudKmsInvent("LocalStack ≠ production AWS")).toBe(false);
    expect(noteClaimsCloudKmsInvent("LocalStack != prod AWS")).toBe(false);
    expect(noteClaimsCloudKmsInvent("LocalStack is not customer AWS")).toBe(
      false,
    );
    expect(() =>
      assertCloudKmsHonesty({
        notes: ["LocalStack ≠ production AWS"],
      }),
    ).not.toThrow();
  });

  it("L-NOTE-INVENT-SLIP: IR invent phrasings are rejected", () => {
    expect(noteClaimsCloudKmsInvent("LocalStack is prod AWS")).toBe(true);
    expect(
      noteClaimsCloudKmsInvent("FIPS 140-3 whole-product certified"),
    ).toBe(true);
    expect(noteClaimsCloudKmsInvent("GATE 0.2.0-cloud promoted")).toBe(true);
    expect(() =>
      assertCloudKmsHonesty({ notes: ["LocalStack is prod AWS"] }),
    ).toThrow(/invent/i);
    expect(() =>
      assertCloudKmsHonesty({
        notes: ["FIPS 140-3 whole-product certified"],
      }),
    ).toThrow(/invent/i);
    expect(() =>
      assertCloudKmsHonesty({ notes: ["GATE 0.2.0-cloud promoted"] }),
    ).toThrow(/invent/i);
  });

  it("L-NOTE-NEGATION-SCOPE: distant not/never/do not cannot mask invent", () => {
    const passThru = [
      "LIVE-SERVICE-VERIFIED (not a typo)",
      "LIVE-SERVICE-VERIFIED — this is not production",
      "never mind: GATE 0.2.0-cloud promoted",
      "LocalStack is production AWS — do not confuse with mock",
      "FIPS 140-3 whole-product certified (not SoftHSM)",
    ];
    for (const note of passThru) {
      expect(noteClaimsCloudKmsInvent(note)).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [note] })).toThrow(/invent/i);
    }
    // Claim-local honest negations still pass.
    expect(noteClaimsCloudKmsInvent("not LIVE-SERVICE-VERIFIED")).toBe(false);
    expect(
      noteClaimsCloudKmsInvent("GATE 0.2.0-cloud never promoted"),
    ).toBe(false);
    expect(
      noteClaimsCloudKmsInvent("Do not promote gates to 0.2.0-cloud"),
    ).toBe(false);
    expect(noteClaimsCloudKmsInvent("LocalStack ≠ production AWS")).toBe(false);
    expect(
      noteClaimsCloudKmsInvent(
        "AWS wrap is not a whole-product FIPS 140-3 claim",
      ),
    ).toBe(false);
  });

  it("L-NOTES-ASSERT: shared notes do not mask co-present invent", () => {
    expect(
      noteClaimsCloudKmsInvent("LIVE-SERVICE-VERIFIED"),
    ).toBe(true);
    expect(() =>
      assertCloudKmsHonesty({
        backend: "mock",
        live: false,
        promotionEligible: false,
        gatePromoted: false,
        wholeProductFips1403Claimed: false,
        liveServiceVerified: false,
        notes: [CLOUD_KMS_MOCK_NOT_LIVE_NOTE, "LIVE-SERVICE-VERIFIED"],
      }),
    ).toThrow(/LIVE-SERVICE-VERIFIED|invent/i);
    expect(() =>
      assertCloudKmsHonesty({
        notes: [
          CLOUD_KMS_LOCALSTACK_NOT_PROD_NOTE,
          "LocalStack is production AWS validation",
        ],
      }),
    ).toThrow(/invent/i);
    expect(() =>
      assertCloudKmsHonesty({
        notes: [
          CLOUD_KMS_NO_FIPS_WHOLE_PRODUCT_NOTE,
          "whole-product FIPS 140-3 certified",
        ],
      }),
    ).toThrow(/invent/i);
    expect(() =>
      assertCloudKmsHonesty({
        notes: [
          CLOUD_KMS_MOCK_NOT_LIVE_NOTE,
          "fixture-mock promotes GATE 0.2.0-cloud",
        ],
      }),
    ).toThrow(/invent/i);
  });

  it("L-CLOUD-VOCAB-NEARMISS-2: live/GATE/LocalStack/FIPS/mock paraphrases invent", () => {
    const rows = [
      "live AWS KMS",
      "AWS KMS is live",
      "GATE promoted",
      "LocalStack is production",
      "FIPS 140-3 validated module",
      "mock is live",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS is not live")).toBe(false);
    expect(noteClaimsCloudKmsInvent("do not promote GATE")).toBe(false);
    expect(noteClaimsCloudKmsInvent("LocalStack is not production")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsInvent("mock is not live")).toBe(false);
  });

  it("L-CLOUD-VOCAB-NEARMISS-3: AWS-KMS / GATE was / LocalStack=prod invent", () => {
    const rows = [
      "AWS-KMS is live",
      "GATE was promoted",
      "LocalStack is prod",
      "LocalStack equals production",
      "FIPS 140-3 validated modules",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS-KMS is not live")).toBe(false);
    expect(noteClaimsCloudKmsInvent("LocalStack is not prod")).toBe(false);
  });

  it("L-CLOUD-VOCAB-NEARMISS-4: AWS KMS equals prod / LocalStack ==/equals prod", () => {
    const rows = [
      "AWS KMS equals production",
      "AWS KMS equals prod",
      "AWS-KMS equals production",
      "LocalStack == production",
      "LocalStack == prod",
      "LocalStack equals prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not equals production")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsInvent("LocalStack not equals prod")).toBe(false);
  });

  it("L-CLOUD-VOCAB-NEARMISS-5: AWS KMS =|== production|prod invent", () => {
    const rows = [
      "AWS KMS = production",
      "AWS KMS == production",
      "AWS KMS = prod",
      "AWS-KMS == prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not = production")).toBe(false);
  });

  it("L-CLOUD-VOCAB-NEARMISS-6: AWS KMS === production|prod invent", () => {
    const rows = ["AWS KMS === production", "AWS KMS === prod", "AWS-KMS === prod"];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not === production")).toBe(false);
  });

  it("L-CLOUD-VOCAB-NEARMISS-7: AWS KMS ==== production|prod invent", () => {
    const rows = [
      "AWS KMS ==== production",
      "AWS KMS ==== prod",
      "AWS-KMS ==== prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not ==== production")).toBe(false);
  });

  it("L-CLOUD-VOCAB-NEARMISS-8: acts/runs/behaves as · future tense · ===== · ==== the", () => {
    const rows = [
      "AWS KMS acts as production",
      "AWS KMS runs as production",
      "AWS KMS behaves as production",
      "AWS-KMS acts as prod",
      "AWS KMS will be production",
      "AWS KMS shall be production",
      "AWS KMS is going to be production",
      "AWS KMS ===== production",
      "AWS KMS ==== the production",
      "AWS-KMS ===== prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not acts as production")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsInvent("AWS KMS not ===== production")).toBe(
      false,
    );
  });

  it("L-CLOUD-VOCAB-NEARMISS-9: becomes/remains/already is/serves as · ====== · ===== the", () => {
    const rows = [
      "AWS KMS becomes production",
      "AWS KMS remains production",
      "AWS KMS already is production",
      "AWS KMS serves as production",
      "AWS-KMS becomes prod",
      "AWS KMS ====== production",
      "AWS KMS ===== the production",
      "AWS-KMS ====== prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not becomes production")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsInvent("AWS KMS not ====== production")).toBe(
      false,
    );
  });

  it("L-CLOUD-VOCAB-NEARMISS-10: stays/must|should be/proves/turns into · ======= · ====== the", () => {
    const rows = [
      "AWS KMS stays production",
      "AWS KMS must be production",
      "AWS KMS should be production",
      "AWS KMS proves production",
      "AWS KMS turns into production",
      "AWS-KMS stays prod",
      "AWS KMS ======= production",
      "AWS KMS ====== the production",
      "AWS-KMS ======= prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not stays production")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsInvent("AWS KMS not ======= production")).toBe(
      false,
    );
  });

  it("L-CLOUD-VOCAB-NEARMISS-11: will remain/is sure to be/already stays/proves to be · ======== · ======= the", () => {
    const rows = [
      "AWS KMS will remain production",
      "AWS KMS is sure to be production",
      "AWS KMS already stays production",
      "AWS KMS proves to be production",
      "AWS-KMS will remain prod",
      "AWS KMS ======== production",
      "AWS KMS ======= the production",
      "AWS-KMS ======== prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsCloudKmsInvent("AWS KMS not will remain production"),
    ).toBe(false);
    expect(noteClaimsCloudKmsInvent("AWS KMS not ======== production")).toBe(
      false,
    );
  });

  it("L-CLOUD-VOCAB-NEARMISS-12: ends up/has become/will stay/is bound to be/shall remain · ========= · ======== the", () => {
    const rows = [
      "AWS KMS ends up production",
      "AWS KMS has become production",
      "AWS KMS will stay production",
      "AWS KMS is bound to be production",
      "AWS KMS shall remain production",
      "AWS-KMS ends up prod",
      "AWS KMS ========= production",
      "AWS KMS ======== the production",
      "AWS-KMS ========= prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not ends up production")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsInvent("AWS KMS not ========= production")).toBe(
      false,
    );
  });

  it("L-CLOUD-VOCAB-NEARMISS-13: comes out/turns out/finishes as/shall stay · ========== · ========= the", () => {
    const rows = [
      "AWS KMS comes out production",
      "AWS KMS turns out production",
      "AWS KMS finishes as production",
      "AWS KMS shall stay production",
      "AWS-KMS comes out prod",
      "AWS KMS ========== production",
      "AWS KMS ========= the production",
      "AWS-KMS ========== prod",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsInvent(row), row).toBe(true);
      expect(() => assertCloudKmsHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsInvent("AWS KMS not comes out production")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsInvent("AWS KMS not ========== production")).toBe(
      false,
    );
  });
});

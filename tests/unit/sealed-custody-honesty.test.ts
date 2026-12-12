/**
 * CRI-SEALED-CUSTODY-HONESTY-01 — R10 sealed HSM/KMS honesty.
 */
import { describe, expect, it } from "vitest";
import {
  CRI_SEALED_CUSTODY_HONESTY_ID,
  SEALED_CUSTODY_NO_FIPS_NOTE,
  SEALED_HSM_SOFTWARE_NOTE,
  SEALED_KMS_LOCAL_NOTE,
  assertSealedCustodyHonesty,
  noteClaimsSealedCustodyInvent,
  sealedCustodyHonestyBanners,
  sealedHsmHonestyStatus,
  sealedKmsHonestyStatus,
} from "../../core/providers/sealed-custody-honesty";
import { custodyStatusReport } from "../../core/providers/custody-status";
import { GET as custodyStatusGet } from "../../src/app/api/custody/status/route";
import {
  assertCustodyHonestyPanelSafe,
  summarizeCustodyStatusResponse,
} from "../../src/lib/custody-honesty-dashboard";
import { noteClaimsCloudKmsInvent } from "../../core/providers/cloud-kms-honesty";

describe("Sealed custody honesty (R10)", () => {
  it("exports shared notes and banners", () => {
    expect(CRI_SEALED_CUSTODY_HONESTY_ID).toBe("CRI-SEALED-CUSTODY-HONESTY-01");
    expect(SEALED_HSM_SOFTWARE_NOTE).toMatch(/not hardware-backed/i);
    expect(SEALED_KMS_LOCAL_NOTE).toMatch(/not a cloud vendor/i);
    expect(SEALED_CUSTODY_NO_FIPS_NOTE).toMatch(/not a whole-product FIPS/i);
    expect(sealedCustodyHonestyBanners().join("\n")).toMatch(/hsm-sealed/i);
  });

  it("sealed status helpers stay software-only", () => {
    const hsm = sealedHsmHonestyStatus();
    expect(hsm.hardwareBacked).toBe(false);
    expect(hsm.live).toBe(false);
    expect(hsm.liveServiceVerified).toBe(false);
    const kms = sealedKmsHonestyStatus();
    expect(kms.cloudVendor).toBe(false);
    expect(kms.liveServiceVerified).toBe(false);
  });

  it("custody report includes sealed honesty locks", () => {
    const report = custodyStatusReport();
    expect(report.sealedHsm.hardwareBacked).toBe(false);
    expect(report.sealedHsm.live).toBe(false);
    expect(report.localSealedKms.live).toBe(false);
    expect(report.localSealedKms.cloudVendor).toBe(false);
    expect(report.fipsPosture.wholeProductFips1403Claimed).toBe(false);
    expect(report.certTlsPolicy.autoReplaceProductionCerts).toBe(false);
  });

  it("HTTP custody status returns honesty banners", async () => {
    const res = await custodyStatusGet();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.honestyId).toBe(CRI_SEALED_CUSTODY_HONESTY_ID);
    expect(body.sealedHsm.hardwareBacked).toBe(false);
    expect(body.localSealedKms.liveServiceVerified).toBe(false);
    expect(body.cloudKms.liveServiceVerified).toBe(false);
    expect(body.honestyBanners.join("\n")).toMatch(/hsm-sealed|local-sealed/i);
    const panel = summarizeCustodyStatusResponse(body);
    expect(() => assertCustodyHonestyPanelSafe(panel)).not.toThrow();
  });

  it("assert rejects hardware/live/FIPS invent", () => {
    expect(() =>
      assertSealedCustodyHonesty({
        kind: "hsm-sealed",
        hardwareBacked: true,
      }),
    ).toThrow(/hardwareBacked/i);
    expect(() =>
      assertSealedCustodyHonesty({
        kind: "local-sealed-kms",
        live: true,
      }),
    ).toThrow(/live must be false/i);
    expect(() =>
      assertSealedCustodyHonesty({
        kind: "local-sealed-kms",
        liveServiceVerified: true,
      }),
    ).toThrow(/liveServiceVerified/i);
    expect(() =>
      assertSealedCustodyHonesty({
        kind: "hsm-sealed",
        wholeProductFips1403Claimed: true,
      }),
    ).toThrow(/wholeProductFips/i);
    expect(() =>
      assertSealedCustodyHonesty({
        kind: "local-sealed-kms",
        cloudVendor: true,
      }),
    ).toThrow(/cloudVendor/i);
  });

  it("note invent rejects hardware/live/FIPS slips with claim-local negation", () => {
    expect(
      noteClaimsSealedCustodyInvent("HARDWARE-VERIFIED", "hsm-sealed"),
    ).toBe(true);
    expect(
      noteClaimsSealedCustodyInvent(
        "hsm-sealed is hardware-backed",
        "hsm-sealed",
      ),
    ).toBe(true);
    expect(
      noteClaimsSealedCustodyInvent(
        "local-sealed-kms is live cloud",
        "local-sealed-kms",
      ),
    ).toBe(true);
    expect(
      noteClaimsSealedCustodyInvent(
        "FIPS 140-3 whole-product certified",
        "hsm-sealed",
      ),
    ).toBe(true);
    expect(
      noteClaimsSealedCustodyInvent(
        "LIVE-SERVICE-VERIFIED (not a typo)",
        "local-sealed-kms",
      ),
    ).toBe(true);
    expect(noteClaimsSealedCustodyInvent(SEALED_HSM_SOFTWARE_NOTE, "hsm-sealed")).toBe(
      false,
    );
    expect(
      noteClaimsSealedCustodyInvent(
        "not HARDWARE-VERIFIED software fixture",
        "hsm-sealed",
      ),
    ).toBe(false);
  });

  it("L-GATE-NOT-WINDOW trailer: loose not…promot no longer clears GATE invent", () => {
    expect(
      noteClaimsCloudKmsInvent("not sure: GATE 0.2.0-cloud promoted"),
    ).toBe(true);
    expect(
      noteClaimsCloudKmsInvent("not GATE 0.2.0-cloud promotion"),
    ).toBe(false);
    expect(
      noteClaimsCloudKmsInvent("Do not promote to 0.2.0-cloud"),
    ).toBe(false);
  });
});

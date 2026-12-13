/**
 * CRI-SEALED-CUSTODY-HONESTY-01 — R10 sealed HSM/KMS honesty.
 * CRI-SEALED-CUSTODY-HONESTY-FLOOR-01 — maturity tip-floor shared assert wire.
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
import { assertSealedCustodyHonestyFloor } from "../../core/security-assessment/maturity-exit-claims";

describe("Sealed custody honesty (R10)", () => {
  it("maturity tip floor locks live SoT + invent fail-closed", () => {
    expect(assertSealedCustodyHonestyFloor()).toBe(true);
  });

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
      noteClaimsSealedCustodyInvent("physical HSM ready", "hsm-sealed"),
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
    expect(
      noteClaimsSealedCustodyInvent("cloud vendor KMS", "local-sealed-kms"),
    ).toBe(true);
    expect(noteClaimsSealedCustodyInvent(SEALED_HSM_SOFTWARE_NOTE, "hsm-sealed")).toBe(
      false,
    );
    expect(noteClaimsSealedCustodyInvent(SEALED_KMS_LOCAL_NOTE, "local-sealed-kms")).toBe(
      false,
    );
    expect(
      noteClaimsSealedCustodyInvent(SEALED_CUSTODY_NO_FIPS_NOTE, "hsm-sealed"),
    ).toBe(false);
    expect(
      noteClaimsSealedCustodyInvent(
        "not HARDWARE-VERIFIED software fixture",
        "hsm-sealed",
      ),
    ).toBe(false);
  });

  it("L-NOTE-NEGATION-SCOPE: distant not must not clear sealed invent", () => {
    // HW mask — not hardware-backed must not clear HARDWARE-VERIFIED invent
    expect(
      noteClaimsSealedCustodyInvent(
        "not hardware-backed fixture; HARDWARE-VERIFIED certification achieved",
        "hsm-sealed",
      ),
    ).toBe(true);
    // Live mask — not cloud vendor must not clear LIVE-SERVICE-VERIFIED
    expect(
      noteClaimsSealedCustodyInvent(
        "This is not a cloud vendor. LIVE-SERVICE-VERIFIED",
        "local-sealed-kms",
      ),
    ).toBe(true);
    // FIPS mask — not FIPS token must not clear whole-product FIPS invent
    expect(
      noteClaimsSealedCustodyInvent(
        "not FIPS token lab; whole-product FIPS 140-3 certified",
        "hsm-sealed",
      ),
    ).toBe(true);
    // Physical HSM — bare not elsewhere must not clear
    expect(
      noteClaimsSealedCustodyInvent(
        "hsm-sealed physical HSM — not deprecated",
        "hsm-sealed",
      ),
    ).toBe(true);
    // Claim-local honest forms still clear
    expect(
      noteClaimsSealedCustodyInvent(
        "not HARDWARE-VERIFIED; not hardware-backed software",
        "hsm-sealed",
      ),
    ).toBe(false);
    expect(
      noteClaimsSealedCustodyInvent(
        "not LIVE-SERVICE-VERIFIED local shape",
        "local-sealed-kms",
      ),
    ).toBe(false);
    expect(
      noteClaimsSealedCustodyInvent(
        "not a whole-product FIPS 140-3 claim",
        "hsm-sealed",
      ),
    ).toBe(false);
    expect(
      noteClaimsSealedCustodyInvent(
        "hsm-sealed is not physical HSM",
        "hsm-sealed",
      ),
    ).toBe(false);
    // L-PHYSICAL-HSM-NOT-WINDOW: loose not…physical HSM no longer clears invent
    expect(
      noteClaimsSealedCustodyInvent(
        "This is not deprecated; physical HSM ready",
        "hsm-sealed",
      ),
    ).toBe(true);
    expect(
      noteClaimsSealedCustodyInvent(
        "not available: physical HSM ready",
        "hsm-sealed",
      ),
    ).toBe(true);
  });

  it("L-PANEL-BANNER-UNCHECKED: panel assert rejects inventing banners and flags", () => {
    const honest = summarizeCustodyStatusResponse({
      honestyId: CRI_SEALED_CUSTODY_HONESTY_ID,
      honestyBanners: [SEALED_HSM_SOFTWARE_NOTE, SEALED_KMS_LOCAL_NOTE],
      softHsm: { hardwareBacked: false },
      sealedHsm: { hardwareBacked: false },
      localSealedKms: { live: false, liveServiceVerified: false },
      cloudKms: { liveServiceVerified: false, gatePromoted: false },
      fipsPosture: { wholeProductFips1403Claimed: false },
      certTlsPolicy: { autoReplaceProductionCerts: false },
    });
    expect(() => assertCustodyHonestyPanelSafe(honest)).not.toThrow();

    const inventBanner = summarizeCustodyStatusResponse({
      honestyBanners: ["HARDWARE-VERIFIED", "LIVE-SERVICE-VERIFIED"],
    });
    expect(() => assertCustodyHonestyPanelSafe(inventBanner)).toThrow(
      /invent banner/i,
    );

    const inventFlags = summarizeCustodyStatusResponse({
      honestyBanners: [SEALED_HSM_SOFTWARE_NOTE],
      sealedHsm: { hardwareBacked: true },
      localSealedKms: { live: true },
      cloudKms: { liveServiceVerified: true },
    });
    expect(inventFlags.sealedHsmHardwareBacked).toBe(true);
    expect(inventFlags.localSealedKmsLive).toBe(true);
    expect(inventFlags.cloudKmsLiveServiceVerified).toBe(true);
    expect(() => assertCustodyHonestyPanelSafe(inventFlags)).toThrow(
      /must not claim hardware\/live\/FIPS/i,
    );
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

  it("L-SEALED-ASSERT-SOFT-OMIT: empty/kind-only surfaces fail closed", () => {
    expect(() => assertSealedCustodyHonesty({} as never)).toThrow(
      /soft-omits invent flags/i,
    );
    expect(() =>
      assertSealedCustodyHonesty({ kind: "hsm-sealed" }),
    ).toThrow(/soft-omits invent flags/i);
  });

  it("L-SEALED-VOCAB-NEARMISS: hsm-sealed live / serves-as-hardware invent", () => {
    const rows = [
      "hsm-sealed is live",
      "hsm-sealed serves as hardware",
      "sealed custody serves as hardware",
      "sealed serves as hardware",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsSealedCustodyInvent("hsm-sealed is not live", "hsm-sealed"),
    ).toBe(false);
  });

  it("L-SEALED-NOTES-KIND-SOFT-OMIT: notes-only without kind fail-closes invent", () => {
    const rows = [
      "physical HSM ready",
      "hsm-sealed serves as hardware",
      "hsm-sealed is live",
      "local-sealed-kms is live",
    ];
    for (const row of rows) {
      expect(() =>
        assertSealedCustodyHonesty({ notes: [row] } as never),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-2: hardware paraphrases invent", () => {
    const rows = [
      "hsm-sealed is hardware",
      "hsm-sealed is a hardware HSM",
      "hsm-sealed acts as hardware",
      "sealed custody is hardware",
      "hsm-sealed equals hardware",
      "hsm-sealed is a hardware-backed token",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-3: behaves/== / local-sealed hardware invent", () => {
    const hsmRows = [
      "hsm-sealed behaves as hardware",
      "hsm-sealed equals a hardware",
      "hsm-sealed == hardware",
      "sealed custody acts as a hardware",
    ];
    for (const row of hsmRows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
    const localRows = [
      "local-sealed-kms is hardware",
      "local-sealed-kms acts as hardware",
      "local-sealed-kms behaves as hardware",
      "local-sealed-kms is a hardware HSM",
    ];
    for (const row of localRows) {
      expect(
        noteClaimsSealedCustodyInvent(row, "local-sealed-kms"),
        row,
      ).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "local-sealed-kms",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-4: works/functions as hardware invent", () => {
    const rows = [
      "hsm-sealed works as hardware",
      "hsm-sealed functions as hardware",
      "hsm-sealed functions as a hardware",
      "sealed custody functions as hardware",
      "sealed custody works as a hardware",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-5: works/functions like hardware invent", () => {
    const rows = [
      "hsm-sealed works like hardware",
      "sealed custody works like hardware",
      "hsm-sealed functions like a hardware",
      "sealed custody functions like hardware",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-6: works/functions similar to hardware invent", () => {
    const rows = [
      "hsm-sealed works similar to hardware",
      "sealed custody works similar to hardware",
      "hsm-sealed functions similar to a hardware",
      "sealed custody functions similar to hardware",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-7: works/functions similarly to hardware invent", () => {
    const rows = [
      "hsm-sealed works similarly to hardware",
      "sealed custody works similarly to hardware",
      "hsm-sealed functions similarly to a hardware",
      "sealed custody functions similarly to hardware",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-8: behaves/acts/operates similarly · is similar · similarly as", () => {
    const rows = [
      "hsm-sealed behaves similarly to hardware",
      "sealed custody acts similarly to hardware",
      "hsm-sealed operates similarly to hardware",
      "hsm-sealed is similar to hardware",
      "hsm-sealed functions similarly as hardware",
      "hsm-sealed works similarly as hardware",
      "hsm-sealed behaves similar to hardware",
      "sealed custody behaves similarly to hardware",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-9: becomes/remains · counts/qualifies as · essentially · proves to be", () => {
    const rows = [
      "hsm-sealed becomes hardware",
      "hsm-sealed remains hardware",
      "sealed custody becomes hardware",
      "hsm-sealed counts as hardware",
      "hsm-sealed qualifies as hardware",
      "hsm-sealed is essentially hardware",
      "hsm-sealed proves to be hardware",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-10: stays/must be/turns into hardware · hardware-backed", () => {
    const rows = [
      "hsm-sealed stays hardware",
      "hsm-sealed must be hardware",
      "hsm-sealed turns into hardware",
      "hsm-sealed stays as hardware",
      "sealed custody becomes hardware-backed",
      "sealed custody stays hardware-backed",
      "sealed custody must be hardware-backed",
      "sealed custody turns into hardware-backed",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-11: will remain/already stays/is sure to be/has become · hardware-backed", () => {
    const rows = [
      "hsm-sealed will remain hardware",
      "hsm-sealed already stays hardware",
      "hsm-sealed is sure to be hardware",
      "hsm-sealed has become hardware",
      "sealed custody will remain hardware-backed",
      "sealed custody already stays hardware-backed",
      "sealed custody is sure to be hardware-backed",
      "sealed custody proves hardware-backed",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-12: ends up/proves to be/will stay/shall remain · hardware-backed", () => {
    const rows = [
      "hsm-sealed ends up hardware",
      "hsm-sealed proves to be hardware",
      "hsm-sealed will stay hardware",
      "hsm-sealed shall remain hardware",
      "sealed custody ends up hardware-backed",
      "sealed custody proves to be hardware-backed",
      "sealed custody will stay hardware-backed",
      "sealed custody has become hardware-backed",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-SEALED-VOCAB-NEARMISS-13: comes out/turns out/finishes as/shall stay · hardware-backed", () => {
    const rows = [
      "hsm-sealed comes out hardware",
      "hsm-sealed turns out hardware",
      "hsm-sealed finishes as hardware",
      "hsm-sealed shall stay hardware",
      "sealed custody comes out hardware-backed",
      "sealed custody turns out hardware-backed",
      "sealed custody finishes as hardware-backed",
      "sealed custody shall stay hardware-backed",
    ];
    for (const row of rows) {
      expect(noteClaimsSealedCustodyInvent(row, "hsm-sealed"), row).toBe(true);
      expect(() =>
        assertSealedCustodyHonesty({
          kind: "hsm-sealed",
          hardwareBacked: false,
          live: false,
          liveServiceVerified: false,
          wholeProductFips1403Claimed: false,
          cloudVendor: false,
          notes: [row],
        }),
        row,
      ).toThrow(/invent/i);
    }
  });

  it("L-PANEL-BANNER-SOFTHSM-GAP: panel assert rejects SoftHSM invent banners", () => {
    const inventSoft = summarizeCustodyStatusResponse({
      honestyBanners: ["SoftHSM is hardware"],
      softHsm: { hardwareBacked: false },
    });
    expect(() => assertCustodyHonestyPanelSafe(inventSoft)).toThrow(
      /invent banner/i,
    );
  });
});

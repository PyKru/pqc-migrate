/**
 * R10 custody honesty dashboard — panel-local invent beyond provider SoTs.
 */
import { describe, expect, it } from "vitest";
import {
  assertCustodyHonestyPanelSafe,
  noteClaimsCustodyPanelInvent,
  summarizeCustodyStatusResponse,
} from "../../src/lib/custody-honesty-dashboard";
import { noteClaimsSoftHsmHardwareInvent } from "../../core/providers/softhsm-honesty";

describe("custody honesty dashboard panel invent", () => {
  it("L-CUSTODY-PANEL-VOCAB-INVENT-01: GATE/auto-replace/release-ready invent", () => {
    const rows = [
      "GATE is promoted",
      "GATE has been promoted",
      "auto-replaces production certificates",
      "production certs auto-replaced",
      "production cert auto-replaced",
      "hardware cloud release ready",
    ];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(noteClaimsCustodyPanelInvent("never GATE is promoted")).toBe(false);
    expect(
      noteClaimsCustodyPanelInvent("not hardware cloud release ready"),
    ).toBe(false);
    expect(() =>
      assertCustodyHonestyPanelSafe(
        summarizeCustodyStatusResponse({
          honestyBanners: ["Local sealed SoftHSM mock only; not hardware"],
          softHsm: { hardwareBacked: false },
          sealedHsm: { hardwareBacked: false },
          localSealedKms: { live: false },
          cloudKms: { liveServiceVerified: false, gatePromoted: false },
          fipsPosture: { wholeProductFips1403Claimed: false },
          certTlsPolicy: { autoReplaceProductionCerts: false },
        }),
      ),
    ).not.toThrow();
  });

  it("SoftHSM≠hardware hold retained via delegated SoT", () => {
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is hardware")).toBe(true);
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
    expect(() =>
      assertCustodyHonestyPanelSafe(
        summarizeCustodyStatusResponse({
          honestyBanners: ["SoftHSM is hardware"],
        }),
      ),
    ).toThrow(/invent banner/i);
  });

  it("L-CUSTODY-PANEL-VOCAB-INVENT-02: GATE was/got · auto replace · hardware-cloud", () => {
    const rows = [
      "GATE was promoted",
      "GATE got promoted",
      "auto replace production certificates",
      "hardware-cloud release ready",
      "hardware-cloud release is ready",
    ];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(noteClaimsCustodyPanelInvent("never GATE was promoted")).toBe(false);
    expect(
      noteClaimsCustodyPanelInvent("not hardware-cloud release ready"),
    ).toBe(false);
  });

  it("L-CUSTODY-PANEL-VOCAB-INVENT-03: GATE has got promoted", () => {
    const rows = ["GATE has got promoted"];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(noteClaimsCustodyPanelInvent("never GATE has got promoted")).toBe(
      false,
    );
  });

  it("L-CUSTODY-PANEL-VOCAB-INVENT-04: GATE will be promoted", () => {
    const rows = ["GATE will be promoted"];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(noteClaimsCustodyPanelInvent("never GATE will be promoted")).toBe(
      false,
    );
  });

  it("L-CUSTODY-PANEL-VOCAB-INVENT-05: GATE shall/is going to/remains promoted", () => {
    const rows = [
      "GATE shall be promoted",
      "GATE is going to be promoted",
      "GATE remains promoted",
    ];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(noteClaimsCustodyPanelInvent("never GATE shall be promoted")).toBe(
      false,
    );
  });

  it("L-CUSTODY-PANEL-VOCAB-INVENT-06: becomes/stays/proves · must get promoted", () => {
    const rows = [
      "GATE becomes promoted",
      "GATE stays promoted",
      "GATE proves promoted",
      "GATE must get promoted",
    ];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(noteClaimsCustodyPanelInvent("never GATE stays promoted")).toBe(
      false,
    );
  });

  it("L-CUSTODY-PANEL-VOCAB-INVENT-07: turns into/will remain/is sure to be/already stays/has become", () => {
    const rows = [
      "GATE turns into promoted",
      "GATE will remain promoted",
      "GATE is sure to be promoted",
      "GATE already stays promoted",
      "GATE has become promoted",
    ];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsCustodyPanelInvent("never GATE will remain promoted"),
    ).toBe(false);
  });

  it("L-CUSTODY-PANEL-VOCAB-INVENT-08: ends up/proves to be/will stay/shall remain/is bound to be", () => {
    const rows = [
      "GATE ends up promoted",
      "GATE proves to be promoted",
      "GATE will stay promoted",
      "GATE shall remain promoted",
      "GATE is bound to be promoted",
    ];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(noteClaimsCustodyPanelInvent("never GATE will stay promoted")).toBe(
      false,
    );
  });

  it("L-CUSTODY-PANEL-VOCAB-INVENT-09: comes out/turns out/finishes as/shall stay/is destined to be", () => {
    const rows = [
      "GATE comes out promoted",
      "GATE turns out promoted",
      "GATE finishes as promoted",
      "GATE shall stay promoted",
      "GATE is destined to be promoted",
    ];
    for (const row of rows) {
      expect(noteClaimsCustodyPanelInvent(row), row).toBe(true);
      expect(() =>
        assertCustodyHonestyPanelSafe(
          summarizeCustodyStatusResponse({ honestyBanners: [row] }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsCustodyPanelInvent("never GATE shall stay promoted"),
    ).toBe(false);
  });
});

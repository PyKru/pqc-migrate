/**
 * CRI-SOFTHSM-HONESTY-01 — R10 SoftHSM ≠ hardware honesty.
 * CRI-SOFTHSM-HONESTY-FLOOR-01 — maturity tip-floor shared assert wire.
 */
import { describe, expect, it } from "vitest";
import {
  CRI_SOFTHSM_HONESTY_ID,
  SOFTHSM_SOFTWARE_FIXTURE_NOTE,
  assertSoftHsmHonesty,
  noteClaimsSoftHsmHardwareInvent,
  softHsmHonestyBanners,
} from "../../core/providers/softhsm-honesty";
import { pkcs11CapabilityMatrix } from "../../core/providers/pkcs11-softhsm";
import { custodyStatusReport } from "../../core/providers/custody-status";
import { assertSoftHsmHonestyFloor } from "../../core/security-assessment/maturity-exit-claims";

describe("SoftHSM honesty (R10)", () => {
  it("maturity tip floor locks live SoT + invent fail-closed", () => {
    expect(assertSoftHsmHonestyFloor()).toBe(true);
  });

  it("exports shared fixture note and banners", () => {
    expect(CRI_SOFTHSM_HONESTY_ID).toBe("CRI-SOFTHSM-HONESTY-01");
    expect(SOFTHSM_SOFTWARE_FIXTURE_NOTE).toMatch(/not hardware-backed/i);
    expect(softHsmHonestyBanners().join("\n")).toMatch(/software PKCS#11 fixture/i);
  });

  it("capability matrix stays software-fixture with hardwareBacked false", () => {
    const matrix = pkcs11CapabilityMatrix();
    expect(matrix.hardwareBacked).toBe(false);
    expect(matrix.fixtureRole).toBe("software-fixture");
    expect(matrix.backendClass).not.toMatch(/hardware/i);
    expect(matrix.algorithms["ML-KEM"]).toBe("unsupported-by-softhsm");
    expect(matrix.algorithms["ML-DSA"]).toBe("unsupported-by-softhsm");
    expect(matrix.notes.some((n) => n.includes(SOFTHSM_SOFTWARE_FIXTURE_NOTE))).toBe(
      true,
    );
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: matrix.hardwareBacked,
        backendClass: matrix.backendClass,
        provider: matrix.provider,
        role: matrix.fixtureRole,
        notes: matrix.notes,
        algorithms: matrix.algorithms,
      }),
    ).not.toThrow();
  });

  it("custody status SoftHSM path never invents hardware", () => {
    const report = custodyStatusReport();
    expect(report.softHsm.hardwareBacked).toBe(false);
    expect(report.softHsm.role).toBe("fixture");
    expect(report.softHsm.notes.some((n) => n.includes(SOFTHSM_SOFTWARE_FIXTURE_NOTE))).toBe(
      true,
    );
    expect(report.fipsPosture.wholeProductFips1403Claimed).toBe(false);
    expect(report.certTlsPolicy.autoReplaceProductionCerts).toBe(false);
  });

  it("assertSoftHsmHonesty rejects hardware invent", () => {
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: true,
        backendClass: "pkcs11-software-token",
      }),
    ).toThrow(/hardwareBacked/);
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        algorithms: { "ML-KEM": "verified" },
      }),
    ).toThrow(/ML-KEM/);
  });

  it("L-NOTES-ASSERT: shared fixture note does not mask co-present HARDWARE-VERIFIED", () => {
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        notes: [SOFTHSM_SOFTWARE_FIXTURE_NOTE, "HARDWARE-VERIFIED"],
      }),
    ).toThrow(/HARDWARE-VERIFIED|hardware validation/i);
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        notes: [SOFTHSM_SOFTWARE_FIXTURE_NOTE, "token is hardware-backed"],
      }),
    ).toThrow(/hardware validation/i);
    // Honest shared note alone still passes.
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        notes: [SOFTHSM_SOFTWARE_FIXTURE_NOTE],
      }),
    ).not.toThrow();
  });

  it("L-ROLE-ASSERT: rejects hardware-fixture and other role slips", () => {
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        role: "hardware-fixture",
      }),
    ).toThrow(/role must be fixture or software-fixture/i);
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        role: "physical-hsm",
      }),
    ).toThrow(/role must be fixture or software-fixture/i);
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        role: "fixture",
      }),
    ).not.toThrow();
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        role: "software-fixture",
      }),
    ).not.toThrow();
  });

  it("L-SOFTHSM-ASSERT-SOFT-OMIT: empty surface fails closed", () => {
    expect(() => assertSoftHsmHonesty({})).toThrow(/soft-omits invent flags/i);
  });

  it("L-SOFTHSM-PHYSICAL-HSM-WINDOW / L-SOFTHSM-VOCAB-NEARMISS", () => {
    expect(
      noteClaimsSoftHsmHardwareInvent(
        "This is not deprecated; physical HSM validated",
      ),
    ).toBe(true);
    expect(
      noteClaimsSoftHsmHardwareInvent("not a physical HSM validated"),
    ).toBe(false);
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is hardware")).toBe(true);
    expect(noteClaimsSoftHsmHardwareInvent("FIPS token certified")).toBe(true);
    expect(() =>
      assertSoftHsmHonesty({
        hardwareBacked: false,
        notes: ["SoftHSM is hardware"],
      }),
    ).toThrow(/hardware validation/i);
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-2: SoftHSM-as-physical-HSM paraphrases invent", () => {
    const rows = [
      "SoftHSM is a physical HSM",
      "SoftHSM is the physical HSM",
      "SoftHSM serves as a physical HSM",
      "SoftHSM acts as a physical HSM",
      "SoftHSM equals physical HSM",
      "SoftHSM = physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    // Honest claim-local denial still clears
    expect(
      noteClaimsSoftHsmHardwareInvent("SoftHSM is not a physical HSM"),
    ).toBe(false);
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-3: SoftHSM-as-hardware paraphrases invent", () => {
    const rows = [
      "SoftHSM serves as hardware",
      "SoftHSM acts as hardware",
      "SoftHSM behaves as hardware",
      "SoftHSM equals hardware",
      "SoftHSM = hardware",
      "SoftHSM is a hardware HSM",
      "SoftHSM is the hardware HSM",
      "SoftHSM is a hardware-backed token",
      "SoftHSM provides hardware",
      "token is FIPS certified",
      "FIPS-certified token",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-4: functions/works/== / article equals invent", () => {
    const rows = [
      "SoftHSM functions as hardware",
      "SoftHSM works as hardware",
      "SoftHSM constitutes as hardware",
      "SoftHSM functions as a physical HSM",
      "SoftHSM == hardware",
      "SoftHSM == physical HSM",
      "SoftHSM equals a hardware",
      "SoftHSM equals a physical HSM",
      "SoftHSM is an hardware HSM",
      "SoftHSM is an physical HSM",
      "SoftHSM provides a hardware",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-5: operates/represents/constitutes hardware invent", () => {
    const rows = [
      "SoftHSM operates as hardware",
      "SoftHSM operates as a physical HSM",
      "SoftHSM represents hardware",
      "SoftHSM represents a hardware",
      "SoftHSM constitutes hardware",
      "SoftHSM constitutes a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    // SoftHSM≠hardware hold retained.
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is hardware")).toBe(true);
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-6: operates hardware without as invent", () => {
    const rows = [
      "SoftHSM operates hardware",
      "SoftHSM operates a hardware",
      "SoftHSM operates physical HSM",
      "SoftHSM operates a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-7: SoftHSM running (as) hardware invent", () => {
    const rows = [
      "SoftHSM running hardware",
      "SoftHSM running as hardware",
      "SoftHSM running a physical HSM",
      "SoftHSM running as a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is hardware")).toBe(true);
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-8: SoftHSM runs as hardware invent", () => {
    const rows = [
      "SoftHSM runs as hardware",
      "SoftHSM runs as a hardware",
      "SoftHSM runs as a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-9: future/state · will run as · runs like invent", () => {
    const rows = [
      "SoftHSM will be hardware",
      "SoftHSM shall be hardware",
      "SoftHSM is going to be hardware",
      "SoftHSM becomes hardware",
      "SoftHSM already is hardware",
      "SoftHSM remains hardware",
      "SoftHSM will run as hardware",
      "SoftHSM runs like hardware",
      "SoftHSM will be a physical HSM",
      "SoftHSM runs like a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    // SoftHSM≠hardware hold retained.
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-10: turns into · proves to be · must/should · essentially/counts/qualifies", () => {
    const rows = [
      "SoftHSM turns into hardware",
      "SoftHSM proves to be hardware",
      "SoftHSM must be hardware",
      "SoftHSM should be hardware",
      "SoftHSM is essentially hardware",
      "SoftHSM counts as hardware",
      "SoftHSM qualifies as hardware",
      "SoftHSM turns into a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-11: stays · remains as · will/must/should act as · stays as", () => {
    const rows = [
      "SoftHSM stays hardware",
      "SoftHSM remains as hardware",
      "SoftHSM will act as hardware",
      "SoftHSM must act as hardware",
      "SoftHSM should act as hardware",
      "SoftHSM stays as hardware",
      "SoftHSM stays as a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-12: will remain/already stays/is sure to be/has become · will stay as/proves as/ends up as", () => {
    const rows = [
      "SoftHSM will remain hardware",
      "SoftHSM already stays hardware",
      "SoftHSM is sure to be hardware",
      "SoftHSM has become hardware",
      "SoftHSM will stay as hardware",
      "SoftHSM proves as hardware",
      "SoftHSM ends up as hardware",
      "SoftHSM has become a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-13: shall remain/is bound to be · will prove as/comes out as/turns out as/finishes as", () => {
    const rows = [
      "SoftHSM shall remain hardware",
      "SoftHSM is bound to be hardware",
      "SoftHSM will prove as hardware",
      "SoftHSM comes out as hardware",
      "SoftHSM turns out as hardware",
      "SoftHSM finishes as hardware",
      "SoftHSM is bound to be a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });

  it("L-SOFTHSM-VOCAB-NEARMISS-14: comes out/turns out/finishes as/shall stay/is destined to be", () => {
    const rows = [
      "SoftHSM comes out hardware",
      "SoftHSM turns out hardware",
      "SoftHSM finishes as hardware",
      "SoftHSM shall stay hardware",
      "SoftHSM is destined to be hardware",
      "SoftHSM is destined to be a physical HSM",
      "SoftHSM shall stay physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsSoftHsmHardwareInvent(row), row).toBe(true);
      expect(() =>
        assertSoftHsmHonesty({ hardwareBacked: false, notes: [row] }),
        row,
      ).toThrow(/hardware validation/i);
    }
    expect(noteClaimsSoftHsmHardwareInvent("SoftHSM is not hardware")).toBe(
      false,
    );
  });
});

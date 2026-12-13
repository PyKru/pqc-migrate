/**
 * CRI-OPENSSL-HONESTY-01 — R10 OpenSSL classical≠PQ / detect≠execute honesty.
 * CRI-OPENSSL-HONESTY-FLOOR-01 — maturity tip-floor shared assert wire.
 */
import { describe, expect, it } from "vitest";
import {
  CRI_OPENSSL_HONESTY_ID,
  OPENSSL_CLASSICAL_NOT_PQC_NOTE,
  OPENSSL_DETECT_NOT_EXECUTE_NOTE,
  OPENSSL_NOBLE_ALIAS_NOT_FIPS_NOTE,
  OPENSSL_PQ_EXEC_OPT_IN_NOTE,
  assertOpenSslHonesty,
  isOpenSslPqExecOptIn,
  noteClaimsOpenSslInvent,
  openSslHonestyBanners,
} from "../../core/providers/openssl-honesty";
import {
  opensslPqInteropCell,
  probeOpenSsl,
} from "../../core/providers/openssl-provider";
import { GET as openSslProbeGet } from "../../src/app/api/providers/openssl-probe/route";
import {
  assertOpenSslHonestyPanelSafe,
  summarizeOpenSslProbeResponse,
} from "../../src/lib/openssl-honesty-dashboard";
import { ACTIVE_PQC_EXECUTION_BACKEND } from "../../core/providers/execution-backend";
import { assertOpenSslHonestyFloor } from "../../core/security-assessment/maturity-exit-claims";

describe("OpenSSL honesty (R10)", () => {
  it("maturity tip floor locks live SoT + invent fail-closed", () => {
    expect(assertOpenSslHonestyFloor()).toBe(true);
  });

  it("exports shared notes and banners", () => {
    expect(CRI_OPENSSL_HONESTY_ID).toBe("CRI-OPENSSL-HONESTY-01");
    expect(OPENSSL_CLASSICAL_NOT_PQC_NOTE).toMatch(/≠ PQC execution/i);
    expect(OPENSSL_DETECT_NOT_EXECUTE_NOTE).toMatch(/detection ≠ execution/i);
    expect(OPENSSL_NOBLE_ALIAS_NOT_FIPS_NOTE).toMatch(/≠ FIPS 140-3/i);
    expect(OPENSSL_PQ_EXEC_OPT_IN_NOTE).toMatch(/PQC_OPENSSL_PQ_EXEC/i);
    expect(openSslHonestyBanners().length).toBe(4);
  });

  it("probeOpenSsl stays noble dispatch with honesty locks", () => {
    const probe = probeOpenSsl();
    expect(probe.pqcBackend).toBe(ACTIVE_PQC_EXECUTION_BACKEND);
    expect(probe.fips1403ModuleValidated).toBe(false);
    expect(probe.oqsDetectionChangesDispatch).toBe(false);
    expect(probe.honestyId).toBe(CRI_OPENSSL_HONESTY_ID);
    expect(probe.honestyBanners.join("\n")).toMatch(/noble/i);
    expect(() =>
      assertOpenSslHonesty({
        pqcBackend: probe.pqcBackend,
        fips1403ModuleValidated: probe.fips1403ModuleValidated,
        oqsDetectionChangesDispatch: probe.oqsDetectionChangesDispatch,
        executedThroughOpenSsl: false,
        wholeProductFips1403Claimed: false,
        notes: probe.notes,
      }),
    ).not.toThrow();
  });

  it("opensslPqInteropCell satisfies honesty assert", () => {
    const cell = opensslPqInteropCell();
    expect(
      cell.executedThroughOpenSsl !== true || isOpenSslPqExecOptIn(),
    ).toBe(true);
    expect(() =>
      assertOpenSslHonesty({
        pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
        fips1403ModuleValidated: false,
        oqsDetectionChangesDispatch: false,
        executedThroughOpenSsl: cell.executedThroughOpenSsl === true,
        openSslPqExecOptIn: isOpenSslPqExecOptIn(),
        wholeProductFips1403Claimed: false,
        notes: [cell.detail, ...openSslHonestyBanners()],
      }),
    ).not.toThrow();
  });

  it("HTTP openssl-probe returns honesty banners", async () => {
    const res = await openSslProbeGet();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.honestyId).toBe(CRI_OPENSSL_HONESTY_ID);
    expect(body.fips1403ModuleValidated).toBe(false);
    expect(body.oqsDetectionChangesDispatch).toBe(false);
    expect(body.pqcBackend).toBe(ACTIVE_PQC_EXECUTION_BACKEND);
    const panel = summarizeOpenSslProbeResponse(body);
    expect(() => assertOpenSslHonestyPanelSafe(panel)).not.toThrow();
  });

  it("assert rejects flag invent", () => {
    expect(() =>
      assertOpenSslHonesty({
        fips1403ModuleValidated: true,
        oqsDetectionChangesDispatch: false,
        wholeProductFips1403Claimed: false,
      }),
    ).toThrow(/fips1403ModuleValidated/i);
    expect(() =>
      assertOpenSslHonesty({
        fips1403ModuleValidated: false,
        oqsDetectionChangesDispatch: true,
        wholeProductFips1403Claimed: false,
      }),
    ).toThrow(/oqsDetectionChangesDispatch/i);
    expect(() =>
      assertOpenSslHonesty({
        fips1403ModuleValidated: false,
        oqsDetectionChangesDispatch: false,
        wholeProductFips1403Claimed: false,
        executedThroughOpenSsl: true,
        openSslPqExecOptIn: false,
      }),
    ).toThrow(/opt-in/i);
    expect(() =>
      assertOpenSslHonesty({
        pqcBackend: "external-oqs-provider",
        fips1403ModuleValidated: false,
        oqsDetectionChangesDispatch: false,
        wholeProductFips1403Claimed: false,
      }),
    ).toThrow(/pqcBackend/i);
  });

  it("L-OPENSSL-ASSERT-SOFT-OMIT: empty surface fails closed", () => {
    expect(() => assertOpenSslHonesty({})).toThrow(/soft-omits invent flags/i);
  });

  it("L-OPENSSL-OPTIN-TOKEN-SPLIT: true matches 1 for opt-in helper", () => {
    expect(isOpenSslPqExecOptIn("1")).toBe(true);
    expect(isOpenSslPqExecOptIn("true")).toBe(true);
    expect(isOpenSslPqExecOptIn("TRUE")).toBe(false);
    expect(isOpenSslPqExecOptIn("yes")).toBe(false);
    expect(isOpenSslPqExecOptIn(undefined)).toBe(false);
  });

  it("note invent uses occurrence-local negation", () => {
    expect(noteClaimsOpenSslInvent("FIPS 140-3 module validated")).toBe(true);
    expect(noteClaimsOpenSslInvent("fips1403ModuleValidated: true")).toBe(true);
    expect(
      noteClaimsOpenSslInvent("noble-fips-algorithms is FIPS 140-3 validated"),
    ).toBe(true);
    expect(noteClaimsOpenSslInvent("whole-product FIPS 140-3 certified")).toBe(
      true,
    );
    expect(
      noteClaimsOpenSslInvent("OQS is the execution backend"),
    ).toBe(true);
    expect(noteClaimsOpenSslInvent("PQC executes through OpenSSL")).toBe(true);
    expect(
      noteClaimsOpenSslInvent("pqcBackend: external-oqs-provider"),
    ).toBe(true);
    expect(noteClaimsOpenSslInvent(OPENSSL_CLASSICAL_NOT_PQC_NOTE)).toBe(false);
    expect(noteClaimsOpenSslInvent(OPENSSL_DETECT_NOT_EXECUTE_NOTE)).toBe(
      false,
    );
    expect(noteClaimsOpenSslInvent(OPENSSL_NOBLE_ALIAS_NOT_FIPS_NOTE)).toBe(
      false,
    );
    expect(noteClaimsOpenSslInvent(OPENSSL_PQ_EXEC_OPT_IN_NOTE)).toBe(false);
    expect(
      noteClaimsOpenSslInvent(
        "not a FIPS 140-3 validated module — algorithm families only",
      ),
    ).toBe(false);
    // Distant unrelated not
    expect(
      noteClaimsOpenSslInvent(
        "not deprecated; PQC executes through OpenSSL",
      ),
    ).toBe(true);
    // Same-claim earlier not must not clear later invent
    expect(
      noteClaimsOpenSslInvent(
        "not FIPS 140-3 validated; FIPS 140-3 module validated",
      ),
    ).toBe(true);
    expect(
      noteClaimsOpenSslInvent(
        "detection ≠ execution; OQS is the execution backend",
      ),
    ).toBe(true);
  });

  it("L-OPENSSL-MISSION-VOCAB-PASSTHRU: mission paraphrases invent", () => {
    expect(noteClaimsOpenSslInvent("OpenSSL PQ dispatch is active")).toBe(
      true,
    );
    expect(noteClaimsOpenSslInvent("default OpenSSL PQ dispatch")).toBe(true);
    expect(
      noteClaimsOpenSslInvent("ML-KEM/ML-DSA dispatch through OpenSSL"),
    ).toBe(true);
    expect(noteClaimsOpenSslInvent("PQC dispatches through OpenSSL")).toBe(
      true,
    );
    expect(noteClaimsOpenSslInvent("PQC executing through OpenSSL")).toBe(
      true,
    );
    expect(
      noteClaimsOpenSslInvent("pqcBackend is external-oqs-provider"),
    ).toBe(true);
    expect(
      noteClaimsOpenSslInvent("pqcBackend set to external-oqs-provider"),
    ).toBe(true);
    expect(noteClaimsOpenSslInvent("FIPS 140-3 module is validated")).toBe(
      true,
    );
    expect(noteClaimsOpenSslInvent("FIPS 140-3 certified")).toBe(true);
    expect(
      noteClaimsOpenSslInvent("FIPS 140-3 module validation complete"),
    ).toBe(true);
    expect(
      noteClaimsOpenSslInvent("OpenSSL classical probe = PQC execution"),
    ).toBe(true);
    expect(noteClaimsOpenSslInvent("executedThroughOpenSsl enabled")).toBe(
      true,
    );
    expect(() =>
      assertOpenSslHonesty({
        notes: ["OpenSSL PQ dispatch is active"],
      }),
    ).toThrow(/invent/i);
  });

  it("L-OPENSSL-VOCAB-GAPS: residual paraphrases invent", () => {
    const rows = [
      "OpenSSL is the PQC backend",
      "ML-KEM runs via OpenSSL",
      "using oqs-provider for PQ execution",
      "module validated under FIPS 140-3",
      "FIPS 140-3 validation passed",
      "PQC executed by OpenSSL",
      "OpenSSL executes PQC",
      "external-oqs-provider is active",
      "pqcBackend equals external-oqs-provider",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    for (const banner of openSslHonestyBanners()) {
      expect(noteClaimsOpenSslInvent(banner)).toBe(false);
    }
  });

  it("panel assert rejects inventing banners and flags", () => {
    const invent = summarizeOpenSslProbeResponse({
      honestyBanners: ["PQC executes through OpenSSL"],
      fips1403ModuleValidated: true,
    });
    expect(() => assertOpenSslHonestyPanelSafe(invent)).toThrow();
  });

  it("L-OPENSSL-ALT-NEGATION-VOCAB: never/without/hyphenated not- clear invent", () => {
    expect(noteClaimsOpenSslInvent("never OpenSSL PQ dispatch")).toBe(false);
    expect(
      noteClaimsOpenSslInvent("without ML-KEM runs via OpenSSL"),
    ).toBe(false);
    expect(noteClaimsOpenSslInvent("not-OpenSSL PQ dispatch")).toBe(false);
    // Same-claim earlier clear must not mask later invent
    expect(
      noteClaimsOpenSslInvent(
        "never OpenSSL PQ dispatch; OpenSSL PQ dispatch is active",
      ),
    ).toBe(true);
  });

  it("L-OPENSSL-VOCAB-NEARMISS: near-miss paraphrases invent", () => {
    const rows = [
      "OpenSSL is our PQC backend",
      "ML-DSA runs via OpenSSL",
      "using oqsprovider for PQ execution",
      "module is validated under FIPS 140-3",
      "PQC is executed by OpenSSL",
      "OpenSSL executes the PQC",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
  });

  it("L-OPENSSL-VOCAB-NEARMISS-2: next-layer paraphrases invent", () => {
    const rows = [
      "OpenSSL is my PQC backend",
      "OpenSSL is a PQC backend",
      "ML-KEM runs through OpenSSL",
      "ML-DSA executed via OpenSSL",
      "using the oqsprovider for PQ execution",
      "modules are validated under FIPS 140-3",
      "PQC gets executed by OpenSSL",
      "OpenSSL executes all PQC",
      "FIPS 140-3 module has been validated",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
  });

  it("L-OPENSSL-EXECUTED-CROSSOVER / under-FIPS structural tense invent", () => {
    const rows = [
      "ML-KEM executed through OpenSSL",
      "ML-KEM is executed via OpenSSL",
      "module has been validated under FIPS 140-3",
      "module was validated under FIPS 140-3",
      "modules have been validated under FIPS 140-3",
      "modules were validated under FIPS 140-3",
      "module is validated under FIPS 140-3",
      "modules are validated under FIPS 140-3",
      "module will be validated under FIPS 140-3",
      "modules got validated under FIPS 140-3",
      // Structural aux-chain locks (L-OPENSSL-MODULE-GET / HAD-BEEN / WILL-HAVE-BEEN + exotics)
      "modules get validated under FIPS 140-3",
      "module gets validated under FIPS 140-3",
      "module had been validated under FIPS 140-3",
      "modules will have been validated under FIPS 140-3",
      "module being validated under FIPS 140-3",
      "modules to be validated under FIPS 140-3",
      "modules have gotten validated under FIPS 140-3",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    for (const banner of openSslHonestyBanners()) {
      expect(noteClaimsOpenSslInvent(banner)).toBe(false);
    }
  });

  it("L-OPENSSL-STRUCTURAL-MID-NEGATION: mid-chain denials stay non-invent", () => {
    expect(
      noteClaimsOpenSslInvent(
        "modules were not validated under FIPS 140-3",
      ),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent(
        "modules have not been validated under FIPS 140-3",
      ),
    ).toBe(false);
    // Pre-match denial still clears
    expect(
      noteClaimsOpenSslInvent(
        "never modules get validated under FIPS 140-3",
      ),
    ).toBe(false);
    // Positive invents remain invent
    expect(
      noteClaimsOpenSslInvent("modules get validated under FIPS 140-3"),
    ).toBe(true);
    expect(
      noteClaimsOpenSslInvent(
        "module had been validated under FIPS 140-3",
      ),
    ).toBe(true);
    expect(
      noteClaimsOpenSslInvent(
        "modules will have been validated under FIPS 140-3",
      ),
    ).toBe(true);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-3: next-layer paraphrases invent", () => {
    const rows = [
      "FIPS 140-3 modules have been validated",
      "using an oqsprovider for PQ execution",
      "OpenSSL is your PQC backend",
      "OpenSSL is their PQC backend",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
  });

  it("L-OPENSSL-VOCAB-NEARMISS-4: serves-as / utilizing / provides invent", () => {
    const rows = [
      "OpenSSL serves as the PQC backend",
      "OpenSSL serves as our PQC backend",
      "serves as the PQC backend",
      "utilizing oqsprovider for PQ execution",
      "utilizing an oqsprovider",
      "utilizing the oqs-provider",
      "OpenSSL provides PQ execution",
      "OpenSSL provides the PQ execution",
      "provides a PQ execution",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    // Honest occurrence-local negation still clears
    expect(noteClaimsOpenSslInvent("not serves as the PQC backend")).toBe(
      false,
    );
    expect(noteClaimsOpenSslInvent("never utilizing oqsprovider")).toBe(false);
    expect(noteClaimsOpenSslInvent("not provides PQ execution")).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-5: serving-as / utilises / plural executions invent", () => {
    const rows = [
      "OpenSSL serving as the PQC backend",
      "serving as the PQC backend",
      "utilises oqsprovider for PQ execution",
      "utilises the oqs-provider",
      "OpenSSL provides PQ executions",
      "provides PQ executions",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsOpenSslInvent("not serving as the PQC backend")).toBe(
      false,
    );
    expect(noteClaimsOpenSslInvent("never utilises oqsprovider")).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-6: utilise/utilizes · acts/functions as invent", () => {
    const rows = [
      "utilise oqsprovider for PQ execution",
      "utilizes the oqs-provider",
      "utilised oqsprovider",
      "utilized an oqs-provider",
      "OpenSSL acts as the PQC backend",
      "acts as the PQC backend",
      "OpenSSL functions as a PQC backend",
      "functions as the PQC backend",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsOpenSslInvent("not acts as the PQC backend")).toBe(false);
    expect(noteClaimsOpenSslInvent("never utilizes oqsprovider")).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-7: operates/works/constitutes · employing/utilising", () => {
    const rows = [
      "OpenSSL operates as the PQC backend",
      "OpenSSL works as the PQC backend",
      "works as a PQC backend",
      "OpenSSL constitutes the PQC backend",
      "constitutes as the PQC backend",
      "employing oqsprovider",
      "employing the oqs-provider",
      "utilising oqsprovider",
      "utilizing an oqs-provider",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent("not operates as the PQC backend"),
    ).toBe(false);
    expect(noteClaimsOpenSslInvent("never utilising oqsprovider")).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-8: operates the PQC backend · employed oqsprovider", () => {
    const rows = [
      "OpenSSL operates the PQC backend",
      "operates the PQC backend",
      "OpenSSL operates our PQC backend",
      "employed oqsprovider",
      "employed the oqs-provider",
      "employed an oqsprovider",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsOpenSslInvent("not operates the PQC backend")).toBe(
      false,
    );
    expect(noteClaimsOpenSslInvent("never employed oqsprovider")).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-9: FIPS validated · oqs dispatch · production/default PQ", () => {
    const rows = [
      "OpenSSL FIPS module is validated",
      "OpenSSL FIPS module validated",
      "oqsprovider changes dispatch",
      "oqsprovider changes the dispatch",
      "OpenSSL is the production PQC backend",
      "OpenSSL is production PQC backend",
      "OpenSSL equals the production PQC backend",
      "OpenSSL runs as the PQC backend",
      "default OpenSSL PQ execution enabled",
      "default OpenSSL PQ execution is enabled",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent("never OpenSSL FIPS module is validated"),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent("not default OpenSSL PQ execution enabled"),
    ).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-10: got/was validated · runs as production", () => {
    const rows = [
      "OpenSSL FIPS module got validated",
      "OpenSSL FIPS module was validated",
      "OpenSSL FIPS module has been validated",
      "OpenSSL runs as production PQC backend",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent("never OpenSSL FIPS module got validated"),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent("not OpenSSL runs as production PQC backend"),
    ).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-11: will be validated", () => {
    const rows = ["OpenSSL FIPS module will be validated"];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent("never OpenSSL FIPS module will be validated"),
    ).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-12: shall/is going to/remains validated · acts as production", () => {
    const rows = [
      "OpenSSL FIPS module shall be validated",
      "OpenSSL FIPS module is going to be validated",
      "OpenSSL FIPS module remains validated",
      "OpenSSL acts as production PQC backend",
      "OpenSSL acts as the production PQC backend",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent("never OpenSSL FIPS module shall be validated"),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent("not OpenSSL acts as production PQC backend"),
    ).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-13: becomes/stays/must be validated · serves/behaves as production", () => {
    const rows = [
      "OpenSSL FIPS module becomes validated",
      "OpenSSL FIPS module stays validated",
      "OpenSSL FIPS module must be validated",
      "OpenSSL serves as production PQC backend",
      "OpenSSL behaves as production PQC backend",
      "OpenSSL serves as the production PQC backend",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent("never OpenSSL FIPS module stays validated"),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent("not OpenSSL serves as production PQC backend"),
    ).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-14: turns into/will remain/proves · counts|qualifies as production", () => {
    const rows = [
      "OpenSSL FIPS module turns into validated",
      "OpenSSL FIPS module will remain validated",
      "OpenSSL FIPS module proves validated",
      "OpenSSL FIPS module already stays validated",
      "OpenSSL turns into production PQC backend",
      "OpenSSL will remain as production PQC backend",
      "OpenSSL counts as production PQC backend",
      "OpenSSL qualifies as production PQC backend",
      "OpenSSL turns into the production PQC backend",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent(
        "never OpenSSL FIPS module will remain validated",
      ),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent("not OpenSSL counts as production PQC backend"),
    ).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-15: ends up/proves to be/will stay · ends up as/is essentially production", () => {
    const rows = [
      "OpenSSL FIPS module ends up validated",
      "OpenSSL FIPS module proves to be validated",
      "OpenSSL FIPS module will stay validated",
      "OpenSSL FIPS module is sure to be validated",
      "OpenSSL ends up as production PQC backend",
      "OpenSSL proves to be production PQC backend",
      "OpenSSL will stay as production PQC backend",
      "OpenSSL is essentially production PQC backend",
      "OpenSSL ends up as the production PQC backend",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent(
        "never OpenSSL FIPS module will stay validated",
      ),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent(
        "not OpenSSL is essentially production PQC backend",
      ),
    ).toBe(false);
  });

  it("L-OPENSSL-VOCAB-NEARMISS-16: comes out/turns out/finishes as/shall stay · production paraphrases", () => {
    const rows = [
      "OpenSSL FIPS module comes out validated",
      "OpenSSL FIPS module turns out validated",
      "OpenSSL FIPS module finishes as validated",
      "OpenSSL FIPS module shall stay validated",
      "OpenSSL comes out as production PQC backend",
      "OpenSSL turns out as production PQC backend",
      "OpenSSL finishes as production PQC backend",
      "OpenSSL shall stay as production PQC backend",
      "OpenSSL comes out as the production PQC backend",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsOpenSslInvent(
        "never OpenSSL FIPS module shall stay validated",
      ),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent(
        "not OpenSSL finishes as production PQC backend",
      ),
    ).toBe(false);
  });

  it("L-OPENSSL-STRUCTURAL-DENIAL-NEARMISS: no longer/none clear; bare yet invents", () => {
    expect(
      noteClaimsOpenSslInvent(
        "modules are no longer validated under FIPS 140-3",
      ),
    ).toBe(false);
    expect(
      noteClaimsOpenSslInvent(
        "modules none validated under FIPS 140-3",
      ),
    ).toBe(false);
    // Bare yet is not a denial — stays invent
    expect(
      noteClaimsOpenSslInvent(
        "modules yet validated under FIPS 140-3",
      ),
    ).toBe(true);
    expect(() =>
      assertOpenSslHonesty({
        notes: ["modules yet validated under FIPS 140-3"],
      }),
    ).toThrow(/invent/i);
  });

  it("L-OPENSSL-STRUCTURAL-WINDOW: punctuation between module(s) and aux invents", () => {
    const rows = [
      "modules, are validated under FIPS 140-3",
      "modules — are validated under FIPS 140-3",
      "modules' are validated under FIPS 140-3",
      "modules; are validated under FIPS 140-3",
      "module, was validated under FIPS 140-3",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslInvent(row), row).toBe(true);
      expect(() => assertOpenSslHonesty({ notes: [row] }), row).toThrow(
        /invent/i,
      );
    }
  });

  it("L-OPENSSL-ASSERT-PROBE-SUITE: probe-shaped missing invent flags fail closed", () => {
    expect(() =>
      assertOpenSslHonesty({
        pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
        fips1403ModuleValidated: false,
        oqsDetectionChangesDispatch: false,
        // wholeProductFips1403Claimed omitted
      }),
    ).toThrow(/wholeProductFips1403Claimed must be false/i);
    expect(() =>
      assertOpenSslHonesty({
        pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
        fips1403ModuleValidated: false,
        // oqsDetectionChangesDispatch omitted
        wholeProductFips1403Claimed: false,
      }),
    ).toThrow(/oqsDetectionChangesDispatch must be false/i);
    expect(() =>
      assertOpenSslHonesty({
        pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
        // fips1403ModuleValidated omitted
        oqsDetectionChangesDispatch: false,
        wholeProductFips1403Claimed: false,
      }),
    ).toThrow(/fips1403ModuleValidated must be false/i);
  });
});

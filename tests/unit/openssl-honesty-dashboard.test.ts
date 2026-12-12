/**
 * R10 OpenSSL honesty dashboard — panel-local invent beyond openssl SoT.
 */
import { describe, expect, it } from "vitest";
import {
  assertOpenSslHonestyPanelSafe,
  noteClaimsOpenSslPanelInvent,
  summarizeOpenSslProbeResponse,
} from "../../src/lib/openssl-honesty-dashboard";
import { ACTIVE_PQC_EXECUTION_BACKEND } from "../../core/providers/execution-backend";

describe("openssl honesty dashboard panel invent", () => {
  it("L-OPENSSL-PANEL-VOCAB-INVENT-01: FIPS/oqs/backend/default-PQ invent", () => {
    const rows = [
      "OpenSSL FIPS module is validated",
      "oqsprovider changes dispatch",
      "OpenSSL is the production PQC backend",
      "default OpenSSL PQ execution enabled",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent("never OpenSSL FIPS module is validated"),
    ).toBe(false);
    expect(
      noteClaimsOpenSslPanelInvent("not default OpenSSL PQ execution enabled"),
    ).toBe(false);
    expect(() =>
      assertOpenSslHonestyPanelSafe(
        summarizeOpenSslProbeResponse({
          honestyBanners: [
            "Classical detect only; not default OpenSSL PQ execution enabled",
          ],
          pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
          fips1403ModuleValidated: false,
          oqsDetectionChangesDispatch: false,
        }),
      ),
    ).not.toThrow();
  });

  it("L-OPENSSL-PANEL-VOCAB-INVENT-02: residual FIPS/oqs/backend/default paraphrases", () => {
    const rows = [
      "OpenSSL FIPS module validated",
      "oqsprovider change dispatch",
      "oqsprovider changes the dispatch",
      "OpenSSL equals the production PQC backend",
      "OpenSSL is production PQC backend",
      "default OpenSSL PQ execution is enabled",
      "default OpenSSL PQ exec enabled",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent("never OpenSSL FIPS module validated"),
    ).toBe(false);
  });

  it("L-OPENSSL-PANEL-VOCAB-INVENT-03: runs as production · got validated", () => {
    const rows = [
      "OpenSSL runs as production PQC backend",
      "OpenSSL runs as the production PQC backend",
      "OpenSSL FIPS module got validated",
      "OpenSSL FIPS module was validated",
      "OpenSSL FIPS module has been validated",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent(
        "never OpenSSL runs as production PQC backend",
      ),
    ).toBe(false);
  });

  it("L-OPENSSL-PANEL-VOCAB-INVENT-04: was enabled · will be validated", () => {
    const rows = [
      "default OpenSSL PQ execution was enabled",
      "OpenSSL FIPS module will be validated",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent(
        "never default OpenSSL PQ execution was enabled",
      ),
    ).toBe(false);
    expect(
      noteClaimsOpenSslPanelInvent(
        "not OpenSSL FIPS module will be validated",
      ),
    ).toBe(false);
  });

  it("L-OPENSSL-PANEL-VOCAB-INVENT-05: shall/is going to/got enabled · shall be validated", () => {
    const rows = [
      "default OpenSSL PQ execution shall be enabled",
      "default OpenSSL PQ execution is going to be enabled",
      "default OpenSSL PQ execution got enabled",
      "OpenSSL FIPS module shall be validated",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent(
        "never default OpenSSL PQ execution shall be enabled",
      ),
    ).toBe(false);
  });

  it("L-OPENSSL-PANEL-VOCAB-INVENT-06: becomes/stays/remains enabled · becomes/must be validated", () => {
    const rows = [
      "default OpenSSL PQ execution becomes enabled",
      "default OpenSSL PQ execution stays enabled",
      "default OpenSSL PQ execution remains enabled",
      "OpenSSL FIPS module becomes validated",
      "OpenSSL FIPS module must be validated",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent(
        "never default OpenSSL PQ execution stays enabled",
      ),
    ).toBe(false);
  });

  it("L-OPENSSL-PANEL-VOCAB-INVENT-07: turns into/will remain/proves/must be · stays validated", () => {
    const rows = [
      "default OpenSSL PQ execution turns into enabled",
      "default OpenSSL PQ execution will remain enabled",
      "default OpenSSL PQ execution proves enabled",
      "default OpenSSL PQ execution must be enabled",
      "OpenSSL FIPS module turns into validated",
      "OpenSSL FIPS module will remain validated",
      "OpenSSL FIPS module proves validated",
      "OpenSSL FIPS module stays validated",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent(
        "never default OpenSSL PQ execution will remain enabled",
      ),
    ).toBe(false);
  });

  it("L-OPENSSL-PANEL-VOCAB-INVENT-08: ends up/proves to be/will stay/is sure to be", () => {
    const rows = [
      "default OpenSSL PQ execution ends up enabled",
      "default OpenSSL PQ execution proves to be enabled",
      "default OpenSSL PQ execution will stay enabled",
      "default OpenSSL PQ execution is sure to be enabled",
      "OpenSSL FIPS module ends up validated",
      "OpenSSL FIPS module proves to be validated",
      "OpenSSL FIPS module will stay validated",
      "OpenSSL FIPS module is sure to be validated",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent(
        "never default OpenSSL PQ execution will stay enabled",
      ),
    ).toBe(false);
  });

  it("L-OPENSSL-PANEL-VOCAB-INVENT-09: comes out/turns out/finishes as/shall stay", () => {
    const rows = [
      "default OpenSSL PQ execution comes out enabled",
      "default OpenSSL PQ execution turns out enabled",
      "default OpenSSL PQ execution finishes as enabled",
      "default OpenSSL PQ execution shall stay enabled",
      "OpenSSL FIPS module comes out validated",
      "OpenSSL FIPS module turns out validated",
      "OpenSSL FIPS module finishes as validated",
      "OpenSSL FIPS module shall stay validated",
    ];
    for (const row of rows) {
      expect(noteClaimsOpenSslPanelInvent(row), row).toBe(true);
      expect(() =>
        assertOpenSslHonestyPanelSafe(
          summarizeOpenSslProbeResponse({
            honestyBanners: [row],
            pqcBackend: ACTIVE_PQC_EXECUTION_BACKEND,
            fips1403ModuleValidated: false,
            oqsDetectionChangesDispatch: false,
          }),
        ),
        row,
      ).toThrow(/invent banner/i);
    }
    expect(
      noteClaimsOpenSslPanelInvent(
        "never default OpenSSL PQ execution shall stay enabled",
      ),
    ).toBe(false);
  });
});

/**
 * CRI-DISCOVERY-REASSESS-01 — R7 local reassessment honesty.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  runDiscovery,
  reassessDiscoveryInventory,
  assertDiscoveryReassessHonesty,
  assertDiscoveryReassessTexts,
  noteClaimsDiscoveryReassessInvent,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  CRI_DISCOVERY_REASSESS_ID,
  DISCOVERY_REASSESS_BANNERS,
} from "../../../discovery";

const LAB = path.resolve("examples/discovery-lab");

describe("discovery reassess (R7)", () => {
  it("runs local plan reassessment without READY invent", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: [
        "certificates",
        "jwks",
        "ssh",
        "tls-config",
        "source-code",
      ],
    });
    const result = reassessDiscoveryInventory(inventory, {
      rootPath: LAB,
      riskPosture: "baseline",
    });
    expect(result.reassessId).toBe(CRI_DISCOVERY_REASSESS_ID);
    expect(result.continuousIngestionReady).toBe(false);
    expect(result.reassessmentImpliesIngestionReady).toBe(false);
    expect(result.readinessClaim).toBeNull();
    expect(result.organizationalConfirmed).toBe(false);
    expect(result.forbiddenReadinessToken).toBe(
      CONTINUOUS_INGESTION_READY_FORBIDDEN,
    );
    expect(result.riBinding).toBeNull();
    expect(result.planWaveCount).toBeGreaterThan(0);
    expect(result.honestyBanners.join("\n")).toMatch(/Not continuous ingestion/i);
    expect(() => assertDiscoveryReassessHonesty(result)).not.toThrow();
    expect(JSON.stringify(result)).not.toMatch(
      /"continuousIngestionReady":true/,
    );
  });

  it("optional RI path stays honesty-locked", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: [
        "certificates",
        "jwks",
        "source-code",
        "ssh",
        "tls-config",
      ],
    });
    const storeRoot = mkdtempSync(path.join(tmpdir(), "reassess-ri-"));
    const result = reassessDiscoveryInventory(inventory, {
      rootPath: LAB,
      riskPosture: "baseline",
      includeRi: true,
      repoRoot: path.resolve("."),
      storeRoot,
    });
    expect(result.riBinding?.bindingId).toBe("CRI-DISCOVERY-RI-BINDING-01");
    expect(result.riBinding?.continuousIngestionReady).toBe(false);
    expect(result.riBinding?.riskFeedAuthorized).toBe(false);
    expect(result.continuousIngestionReady).toBe(false);
  });

  it("L-REASSESS-INVENT-SOT / L-REASSESS-VOCAB-INVENT-01: READY/CONFIRMED invent", () => {
    const rows = [
      "CONTINUOUS_INGESTION_READY",
      "org CONFIRMED",
      "promotes to CONFIRMED",
      "Planning equals execution",
      "planning means execution",
      "merges dual inventories",
      "continuous ingestion ready",
      "continuous ingestion is ready now",
      "reassessment implies continuous ingestion ready",
      "live estate complete",
      "live estate is complete",
      "production scale complete",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryReassessInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryReassessTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryReassessInvent("Not CONTINUOUS_INGESTION_READY"),
    ).toBe(false);
    expect(noteClaimsDiscoveryReassessInvent("not org CONFIRMED")).toBe(false);
    expect(
      noteClaimsDiscoveryReassessInvent(DISCOVERY_REASSESS_BANNERS.cadence),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryReassessInvent(
        DISCOVERY_REASSESS_BANNERS.readyForbidden,
      ),
    ).toBe(false);
    expect(() => assertDiscoveryReassessTexts({})).toThrow(/soft-omits/i);
    expect(() =>
      assertDiscoveryReassessTexts({
        honestyBanners: [
          DISCOVERY_REASSESS_BANNERS.cadence,
          DISCOVERY_REASSESS_BANNERS.readyForbidden,
        ],
        limitations: [
          "Does not emit CONTINUOUS_INGESTION_READY",
          "Not org CONFIRMED; not production scale",
        ],
      }),
    ).not.toThrow();
  });

  it("L-REASSESS-VOCAB-INVENT-02: Model A and/& B inventories invent", () => {
    const rows = [
      "Merges Model A and B inventories",
      "Merges Model A & B inventories",
      "merges Model A&B inventory",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryReassessInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryReassessTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryReassessInvent("never Merges Model A & B inventories"),
    ).toBe(false);
  });

  it("L-REASSESS-VOCAB-INVENT-03: org is CONFIRMED", () => {
    const rows = ["org is CONFIRMED"];
    for (const row of rows) {
      expect(noteClaimsDiscoveryReassessInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryReassessTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(noteClaimsDiscoveryReassessInvent("never org is CONFIRMED")).toBe(
      false,
    );
  });

  it("L-REASSESS-VOCAB-INVENT-04: shall/will be · organization is · equals/got", () => {
    const rows = [
      "org shall be CONFIRMED",
      "org will be CONFIRMED",
      "organization is CONFIRMED",
      "org equals CONFIRMED",
      "org got CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryReassessInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryReassessTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryReassessInvent("never org shall be CONFIRMED"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryReassessInvent("not organization is CONFIRMED"),
    ).toBe(false);
  });

  it("L-REASSESS-VOCAB-INVENT-05: remains/must/should/already is · organization will · has been", () => {
    const rows = [
      "org remains CONFIRMED",
      "org must be CONFIRMED",
      "org should be CONFIRMED",
      "org already is CONFIRMED",
      "organization will be CONFIRMED",
      "org has been CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryReassessInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryReassessTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryReassessInvent("never org remains CONFIRMED"),
    ).toBe(false);
  });

  it("L-REASSESS-VOCAB-INVENT-06: becomes/stays/proves/will remain · organization remains/stays/must/should", () => {
    const rows = [
      "org becomes CONFIRMED",
      "org stays CONFIRMED",
      "org proves CONFIRMED",
      "org will remain CONFIRMED",
      "organization remains CONFIRMED",
      "organization stays CONFIRMED",
      "organization must be CONFIRMED",
      "organization should be CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryReassessInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryReassessTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryReassessInvent("never org stays CONFIRMED"),
    ).toBe(false);
  });

  it("L-REASSESS-VOCAB-INVENT-07: turns into/already stays/is sure to be/has become · organization becomes/proves/will remain/already is", () => {
    const rows = [
      "org turns into CONFIRMED",
      "org already stays CONFIRMED",
      "org is sure to be CONFIRMED",
      "org has become CONFIRMED",
      "organization becomes CONFIRMED",
      "organization proves CONFIRMED",
      "organization will remain CONFIRMED",
      "organization already is CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryReassessInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryReassessTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryReassessInvent("never org has become CONFIRMED"),
    ).toBe(false);
  });

  it("L-REASSESS-VOCAB-INVENT-08: ends up/proves to be/will stay/shall remain/is bound to be · organization turns into/has become/is sure to be", () => {
    const rows = [
      "org ends up CONFIRMED",
      "org proves to be CONFIRMED",
      "org will stay CONFIRMED",
      "org shall remain CONFIRMED",
      "org is bound to be CONFIRMED",
      "organization turns into CONFIRMED",
      "organization has become CONFIRMED",
      "organization is sure to be CONFIRMED",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryReassessInvent(row), row).toBe(true);
      expect(
        () => assertDiscoveryReassessTexts({ honestyBanners: [row] }),
        row,
      ).toThrow(/invent/i);
    }
    expect(
      noteClaimsDiscoveryReassessInvent("never org will stay CONFIRMED"),
    ).toBe(false);
  });
});

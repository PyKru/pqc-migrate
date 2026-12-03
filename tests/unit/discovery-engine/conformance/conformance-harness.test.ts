/**
 * CRI-COLLECT-04 — Universal Discovery collector contract conformance harness.
 *
 * Offline only: no network, cloud API, credentials, or privileged deps.
 */
import { describe, expect, it } from "vitest";
import {
  CONFORMANCE_ADAPTERS,
  CONFORMANCE_CHECKS,
  CONFORMANCE_MATRIX,
  REGISTERED_COLLECTOR_IDS,
  inventoryRegisteredCollectors,
  runAllCollectorConformance,
  runCollectorConformance,
} from "../../../../discovery/conformance";

describe("CRI-COLLECT-04 registry inventory", () => {
  it("lists every registered collector matching the documented tip set", () => {
    const inv = inventoryRegisteredCollectors();
    expect(inv.map((c) => c.id).sort()).toEqual(
      [...REGISTERED_COLLECTOR_IDS].sort(),
    );
    expect(inv).toHaveLength(8);
    expect(inv.every((c) => c.version === "0.1.0")).toBe(true);
    const passive = inv.find((c) => c.id === "passive-network");
    expect(passive?.inDefaultCollectors).toBe(false);
  });

  it("has a conformance adapter for every registered collector", () => {
    const ids = new Set(CONFORMANCE_ADAPTERS.map((a) => a.collectorId));
    for (const id of REGISTERED_COLLECTOR_IDS) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it("records explicit exemptions for every unsupported matrix cell", () => {
    for (const check of CONFORMANCE_CHECKS) {
      for (const collectorId of REGISTERED_COLLECTOR_IDS) {
        const cell = CONFORMANCE_MATRIX[check.id][collectorId];
        if (cell !== "unsupported") continue;
        const adapter = CONFORMANCE_ADAPTERS.find(
          (a) => a.collectorId === collectorId,
        )!;
        expect(
          adapter.exemptions.some((e) => e.checkId === check.id),
          `${collectorId}/${check.id} unsupported without exemption`,
        ).toBe(true);
      }
    }
  });
});

describe("CRI-COLLECT-04 universal conformance (C1–C9)", () => {
  it("passes conformance for every registered collector adapter", async () => {
    const reports = await runAllCollectorConformance();
    expect(reports).toHaveLength(REGISTERED_COLLECTOR_IDS.length);
    const failures = reports
      .filter((r) => !r.passed)
      .map((r) => ({
        collectorId: r.collectorId,
        findings: r.findings.filter((f) => !f.ok),
      }));
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
  }, 60_000);

  it("certificates adapter exercises offline-live provenance + fingerprint path", async () => {
    const adapter = CONFORMANCE_ADAPTERS.find((a) => a.collectorId === "certificates")!;
    const report = await runCollectorConformance(adapter);
    expect(report.passed).toBe(true);
    expect(report.observationCount).toBeGreaterThan(0);
    const c2 = report.findings.find((f) => f.checkId === "C2_provenance");
    expect(c2?.ok).toBe(true);
    expect(c2?.exempted).not.toBe(true);
  });

  it("tls-endpoint uses shape-double with explicit exemptions (no network)", async () => {
    const adapter = CONFORMANCE_ADAPTERS.find((a) => a.collectorId === "tls-endpoint")!;
    expect(adapter.mode).toBe("shape-double");
    const report = await runCollectorConformance(adapter);
    expect(report.passed).toBe(true);
    expect(adapter.exemptions.length).toBeGreaterThan(0);
  });
});

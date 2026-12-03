/**
 * CRI-COLLECT-04 / 04A — Universal Discovery collector contract conformance harness.
 *
 * Offline only: no network, cloud API, credentials, or privileged deps.
 */
import { mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  CONFORMANCE_ADAPTERS,
  CONFORMANCE_CHECKS,
  CONFORMANCE_MATRIX,
  REGISTERED_COLLECTOR_IDS,
  assertSafeTempRoot,
  inventoryRegisteredCollectors,
  runAllCollectorConformance,
  runCollectorConformance,
} from "../../../../discovery/conformance";
import { fingerprintBytes } from "../../../../capabilities/discovery/identity";
import {
  checkC1Determinism,
} from "../../../../discovery/conformance/checks";
import type { CollectorResult } from "../../../../discovery/conformance/types";

describe("CRI-COLLECT-04 registry inventory", () => {
  it("lists every registered collector matching the documented tip set", () => {
    const inv = inventoryRegisteredCollectors();
    expect(inv.map((c) => c.id).sort()).toEqual(
      [...REGISTERED_COLLECTOR_IDS].sort(),
    );
    expect(inv).toHaveLength(REGISTERED_COLLECTOR_IDS.length);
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
        cleanupError: r.cleanupError,
        findings: r.findings.filter((f) => !f.ok),
      }));
    expect(failures, JSON.stringify(failures, null, 2)).toEqual([]);
    expect(reports.every((r) => !r.cleanupError)).toBe(true);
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

  it("tls-endpoint evaluates C1 on deterministic shape-double (no live TLS, no C1 exemption)", async () => {
    const adapter = CONFORMANCE_ADAPTERS.find((a) => a.collectorId === "tls-endpoint")!;
    expect(adapter.mode).toBe("shape-double");
    expect(adapter.exemptions.some((e) => e.checkId === "C1_determinism")).toBe(
      false,
    );
    const report = await runCollectorConformance(adapter);
    expect(report.passed).toBe(true);
    const c1 = report.findings.find((f) => f.checkId === "C1_determinism");
    expect(c1?.ok).toBe(true);
    expect(c1?.exempted).not.toBe(true);
    expect(c1?.detail).toMatch(/stable observationIds/i);
  });

  it("tls-endpoint unstable shape-double fails C1", async () => {
    const adapter = CONFORMANCE_ADAPTERS.find((a) => a.collectorId === "tls-endpoint")!;
    const stable = await adapter.shapeCollect!({
      scope: {
        scopeId: "s",
        filesystemRoots: [],
        includeCollectors: ["tls-endpoint"],
      } as never,
      runId: "run-a",
      nowIso: "2026-12-03T00:00:00.000Z",
    });
    const unstableA: CollectorResult = {
      ...stable,
      observations: [
        {
          ...stable.observations[0]!,
          observationId: fingerprintBytes(`unstable|${Date.now()}|a`).slice(0, 32),
        },
      ],
    };
    const unstableB: CollectorResult = {
      ...stable,
      observations: [
        {
          ...stable.observations[0]!,
          observationId: fingerprintBytes(`unstable|${Date.now()}|b`).slice(0, 32),
        },
      ],
    };
    expect(checkC1Determinism(adapter, unstableA, unstableB).ok).toBe(false);
  });

  it("kubernetes-tls has no C3 exemption and binds independent Secret bytes", async () => {
    const adapter = CONFORMANCE_ADAPTERS.find(
      (a) => a.collectorId === "kubernetes-tls",
    )!;
    expect(
      adapter.exemptions.some((e) => e.checkId === "C3_evidence_integrity"),
    ).toBe(false);
    const report = await runCollectorConformance(adapter);
    expect(report.passed).toBe(true);
    expect(report.observationCount).toBeGreaterThan(0);
    const c3 = report.findings.find((f) => f.checkId === "C3_evidence_integrity");
    expect(c3?.ok).toBe(true);
    expect(c3?.exempted).not.toBe(true);
    expect(c3?.detail).toMatch(/file-bytes/i);
  });

  it("oversized-only probes emit FILE_TOO_LARGE partial for source/ssh/deps", async () => {
    for (const id of ["source-code", "ssh", "dependencies"] as const) {
      const adapter = CONFORMANCE_ADAPTERS.find((a) => a.collectorId === id)!;
      const report = await runCollectorConformance(adapter);
      expect(report.passed, id).toBe(true);
      const c7 = report.findings.find((f) => f.checkId === "C7_resource_safety");
      expect(c7?.ok, id).toBe(true);
      expect(c7?.detail, id).toMatch(/FILE_TOO_LARGE/);
    }
  }, 60_000);

  it("R5: temp roots use safe prefix and are removed after the run", async () => {
    const probe = mkdtempSync(path.join(tmpdir(), "cri-collect-04-probe-"));
    expect(() => assertSafeTempRoot(probe)).not.toThrow();
    expect(() =>
      assertSafeTempRoot(path.join(tmpdir(), "not-harness-root")),
    ).toThrow(/refusing to delete/);
    expect(() => assertSafeTempRoot("/tmp")).toThrow(/refusing to delete/);

    const adapter = CONFORMANCE_ADAPTERS.find((a) => a.collectorId === "certificates")!;
    const before = mkdtempSync(path.join(tmpdir(), "cri-collect-04-sentinel-"));
    const report = await runCollectorConformance(adapter);
    expect(report.cleanupError).toBeUndefined();
    expect(report.passed).toBe(true);
    // Sentinel we created remains; harness-owned roots from the run must be gone.
    expect(existsSync(before)).toBe(true);
  });
});

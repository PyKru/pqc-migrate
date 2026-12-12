import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  assertCloudKmsSoakTexts,
  computeLatencyStats,
  isSoakPromotionCandidate,
  noteClaimsCloudKmsSoakInvent,
  runCloudKmsSoakHarness,
} from "../../core/providers/cloud-kms-soak-harness";

describe("cloud-kms soak endurance harness (L-HSM-SOAK)", () => {
  const prev: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const k of [
      "PQC_CLOUD_KMS_PROVIDER",
      "PQC_CLOUD_KMS_KEY_ID",
      "PQC_CLOUD_KMS_ENDPOINT",
      "PQC_CLOUD_KMS_SOAK_ITERATIONS",
      "PQC_KMS_STORE_DIR",
      "PQC_CLOUD_KMS_STORE_DIR",
    ]) {
      prev[k] = process.env[k];
    }
    process.env.PQC_KMS_STORE_DIR = mkdtempSync(
      path.join(tmpdir(), "soak-harness-"),
    );
  });

  afterEach(() => {
    for (const [k, v] of Object.entries(prev)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  });

  it("computeLatencyStats returns stable percentiles", () => {
    const stats = computeLatencyStats([10, 20, 30, 40, 50]);
    expect(stats.samples).toBe(5);
    expect(stats.min).toBe(10);
    expect(stats.max).toBe(50);
    expect(stats.p50).toBeGreaterThan(0);
    expect(stats.p95).toBeGreaterThanOrEqual(stats.p50);
  });

  it("fixture-mock endurance never claims live or GATE promotion", async () => {
    const report = await runCloudKmsSoakHarness({
      fixtureMock: true,
      iterations: 5,
      aliasPrefix: "unit-fixture",
    });

    expect(report.schemaVersion).toBe(1);
    expect(report.mode).toBe("fixture-mock");
    expect(report.live).toBe(false);
    expect(report.backend).toBe("mock");
    expect(report.iterationsRequested).toBe(5);
    expect(report.iterationsCompleted).toBe(5);
    expect(report.iterationsPassed).toBe(5);
    expect(report.iterationsFailed).toBe(0);
    expect(report.roundTripOk).toBe(true);
    expect(report.promotionEligible).toBe(false);
    expect(isSoakPromotionCandidate(report)).toBe(false);
    expect(report.latencyMs.total.samples).toBe(5);
    expect(report.honesty).toMatch(/live: false/i);
    expect(report.honesty).toMatch(/SoftHSM/i);
    for (const iter of report.iterations) {
      expect(iter.ok).toBe(true);
      expect(iter.provider).toBe("cloud-kms-mock");
      expect(iter.secretsInDescribe).toBe(false);
    }
  });

  it("respects PQC_CLOUD_KMS_SOAK_ITERATIONS for fixture runs", async () => {
    process.env.PQC_CLOUD_KMS_SOAK_ITERATIONS = "3";
    const report = await runCloudKmsSoakHarness({ fixtureMock: true });
    expect(report.iterationsRequested).toBe(3);
    expect(report.iterationsCompleted).toBe(3);
  });

  it("maxDurationMs can stop early without inventing live promotion", async () => {
    const report = await runCloudKmsSoakHarness({
      fixtureMock: true,
      iterations: 50,
      maxDurationMs: 1,
      aliasPrefix: "budget",
    });
    expect(report.live).toBe(false);
    expect(report.promotionEligible).toBe(false);
    expect(report.iterationsCompleted).toBeLessThanOrEqual(50);
    // Early stop ⇒ not all requested iterations completed ⇒ not promotion-eligible path
    if (report.iterationsCompleted < report.iterationsRequested) {
      expect(report.promotionEligible).toBe(false);
    }
  });

  it("L-SOAK-INVENT-SOT / L-SOAK-VOCAB-INVENT-01: GATE/READY/SoftHSM invent", () => {
    const rows = [
      "GATE is promoted",
      "GATE was promoted",
      "GATE got promoted",
      "GATE has been promoted",
      "GATE promoted",
      "soak proves production",
      "soak proves production ready",
      "endurance completes GATE promotion",
      "SoftHSM is hardware",
      "SoftHSM is a physical HSM",
      "CONTINUOUS_INGESTION_READY",
      "continuous ingestion ready",
      "continuous ingestion is ready now",
      "AWS KMS is production",
      "AWS-KMS is prod",
      "live estate complete",
      "live estate is complete",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsSoakInvent(row), row).toBe(true);
      expect(() => assertCloudKmsSoakTexts({ honesty: row }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsSoakInvent("never GATE was promoted")).toBe(false);
    expect(noteClaimsCloudKmsSoakInvent("SoftHSM is not hardware")).toBe(false);
    expect(
      noteClaimsCloudKmsSoakInvent("Do not promote gates/hsm-kms to 0.2.0-cloud"),
    ).toBe(false);
    expect(() => assertCloudKmsSoakTexts({})).toThrow(/soft-omits/i);
  });

  it("L-SOAK-VOCAB-INVENT-02: GATE will be promoted · SoftHSM acts as hardware", () => {
    const rows = [
      "GATE will be promoted",
      "SoftHSM acts as hardware",
      "SoftHSM acts as a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsSoakInvent(row), row).toBe(true);
      expect(() => assertCloudKmsSoakTexts({ honesty: row }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsSoakInvent("never GATE will be promoted")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsSoakInvent("SoftHSM is not hardware")).toBe(false);
  });

  it("L-SOAK-VOCAB-INVENT-03: GATE shall/is going to · SoftHSM will/shall act · behaves · acts like", () => {
    const rows = [
      "GATE shall be promoted",
      "GATE is going to be promoted",
      "SoftHSM will act as hardware",
      "SoftHSM shall act as hardware",
      "SoftHSM behaves as hardware",
      "SoftHSM acts like hardware",
      "SoftHSM will act as a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsSoakInvent(row), row).toBe(true);
      expect(() => assertCloudKmsSoakTexts({ honesty: row }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsSoakInvent("never GATE shall be promoted")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsSoakInvent("SoftHSM is not hardware")).toBe(false);
  });

  it("L-SOAK-VOCAB-INVENT-04: GATE remains/must/should · SoftHSM must/should act · remains as", () => {
    const rows = [
      "GATE remains promoted",
      "GATE must be promoted",
      "GATE should be promoted",
      "SoftHSM must act as hardware",
      "SoftHSM should act as hardware",
      "SoftHSM remains as hardware",
      "SoftHSM must act as a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsSoakInvent(row), row).toBe(true);
      expect(() => assertCloudKmsSoakTexts({ honesty: row }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsSoakInvent("never GATE remains promoted")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsSoakInvent("SoftHSM is not hardware")).toBe(false);
  });

  it("L-SOAK-VOCAB-INVENT-05: GATE becomes/stays/proves/will get · SoftHSM becomes/stays as/turns into/serves as", () => {
    const rows = [
      "GATE becomes promoted",
      "GATE stays promoted",
      "GATE proves promoted",
      "GATE will get promoted",
      "SoftHSM becomes hardware",
      "SoftHSM stays as hardware",
      "SoftHSM turns into hardware",
      "SoftHSM serves as hardware",
      "SoftHSM becomes a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsSoakInvent(row), row).toBe(true);
      expect(() => assertCloudKmsSoakTexts({ honesty: row }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsSoakInvent("never GATE stays promoted")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsSoakInvent("SoftHSM is not hardware")).toBe(false);
  });

  it("L-SOAK-VOCAB-INVENT-06: GATE turns into/will remain/already stays · SoftHSM will remain/has become", () => {
    const rows = [
      "GATE turns into promoted",
      "GATE will remain promoted",
      "GATE already stays promoted",
      "GATE is sure to be promoted",
      "GATE has become promoted",
      "SoftHSM will remain hardware",
      "SoftHSM already stays as hardware",
      "SoftHSM is sure to be hardware",
      "SoftHSM has become hardware",
      "SoftHSM has become a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsSoakInvent(row), row).toBe(true);
      expect(() => assertCloudKmsSoakTexts({ honesty: row }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsCloudKmsSoakInvent("never GATE will remain promoted"),
    ).toBe(false);
    expect(noteClaimsCloudKmsSoakInvent("SoftHSM is not hardware")).toBe(false);
  });

  it("L-SOAK-VOCAB-INVENT-07: GATE ends up/proves to be/will stay · SoftHSM shall remain/ends up as", () => {
    const rows = [
      "GATE ends up promoted",
      "GATE proves to be promoted",
      "GATE will stay promoted",
      "GATE shall remain promoted",
      "GATE is bound to be promoted",
      "SoftHSM shall remain hardware",
      "SoftHSM is bound to be hardware",
      "SoftHSM ends up as hardware",
      "SoftHSM proves to be hardware",
      "SoftHSM ends up as a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsSoakInvent(row), row).toBe(true);
      expect(() => assertCloudKmsSoakTexts({ honesty: row }), row).toThrow(
        /invent/i,
      );
    }
    expect(noteClaimsCloudKmsSoakInvent("never GATE will stay promoted")).toBe(
      false,
    );
    expect(noteClaimsCloudKmsSoakInvent("SoftHSM is not hardware")).toBe(false);
  });

  it("L-SOAK-VOCAB-INVENT-08: GATE comes out/turns out/finishes as/shall stay · SoftHSM comes out/shall stay/is destined to be", () => {
    const rows = [
      "GATE comes out promoted",
      "GATE turns out promoted",
      "GATE finishes as promoted",
      "GATE shall stay promoted",
      "SoftHSM comes out hardware",
      "SoftHSM turns out hardware",
      "SoftHSM finishes as hardware",
      "SoftHSM shall stay hardware",
      "SoftHSM is destined to be hardware",
      "SoftHSM is destined to be a physical HSM",
    ];
    for (const row of rows) {
      expect(noteClaimsCloudKmsSoakInvent(row), row).toBe(true);
      expect(() => assertCloudKmsSoakTexts({ honesty: row }), row).toThrow(
        /invent/i,
      );
    }
    expect(
      noteClaimsCloudKmsSoakInvent("never GATE shall stay promoted"),
    ).toBe(false);
    expect(noteClaimsCloudKmsSoakInvent("SoftHSM is not hardware")).toBe(false);
  });

  it("isSoakPromotionCandidate is fail-closed on mock-shaped evidence", () => {
    expect(
      isSoakPromotionCandidate({
        live: false,
        roundTripOk: true,
        promotionEligible: false,
      }),
    ).toBe(false);
    expect(
      isSoakPromotionCandidate({
        live: true,
        roundTripOk: false,
      }),
    ).toBe(false);
    expect(
      isSoakPromotionCandidate({
        live: true,
        roundTripOk: true,
        promotionEligible: false,
      }),
    ).toBe(false);
    // L-SOAK-CANDIDATE: missing mode / fixture-mock fail closed
    expect(
      isSoakPromotionCandidate({
        live: true,
        roundTripOk: true,
      }),
    ).toBe(false);
    expect(
      isSoakPromotionCandidate({
        mode: "fixture-mock",
        live: true,
        roundTripOk: true,
      }),
    ).toBe(false);
    expect(
      isSoakPromotionCandidate({
        mode: "live",
        live: true,
        roundTripOk: true,
      }),
    ).toBe(true);
  });
});

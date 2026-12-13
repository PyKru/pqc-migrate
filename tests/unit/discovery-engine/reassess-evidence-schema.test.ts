/**
 * CRI-ENTERPRISE-TRANSFORM-02 W8 — reassess→RI→plan evidence schema lock.
 * CRI-EXIT6-REASSESS-EVIDENCE-FLOOR-01 — shared maturity tip-floor wire.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  buildReassessEvidenceEnvelope,
  CRI_REASSESS_EVIDENCE_MISSION,
  CRI_REASSESS_EVIDENCE_SCHEMA_ID,
  reassessDiscoveryInventory,
  runDiscovery,
  validateReassessEvidenceEnvelope,
} from "../../../discovery";
import {
  assertReassessEvidenceHonestyFloor,
  buildHonestReassessEvidenceEnvelopeFixture,
} from "../../../core/security-assessment/maturity-exit-claims";

const LAB = path.resolve("examples/discovery-lab");

describe("CRI-ENTERPRISE-TRANSFORM-02 reassess evidence schema", () => {
  it("maturity tip floor locks live validate + invent fail-closed", () => {
    expect(assertReassessEvidenceHonestyFloor()).toBe(true);
    const synthetic = buildHonestReassessEvidenceEnvelopeFixture();
    expect(validateReassessEvidenceEnvelope(synthetic).ok).toBe(true);
  });

  it("builds a locked honesty envelope without READY / Exit Met seals", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["certificates", "ssh"],
    });
    const result = reassessDiscoveryInventory(inventory, {
      rootPath: LAB,
      riskPosture: "baseline",
      scannedAt: "2026-12-12T00:00:00.000Z",
    });
    const envelope = buildReassessEvidenceEnvelope(result);
    expect(envelope.schemaId).toBe(CRI_REASSESS_EVIDENCE_SCHEMA_ID);
    expect(envelope.mission).toBe(CRI_REASSESS_EVIDENCE_MISSION);
    expect(envelope.continuousIngestionReady).toBe(false);
    expect(envelope.readinessClaim).toBeNull();
    expect(envelope.claimsExit5Met).toBe(false);
    expect(envelope.claimsExit6Met).toBe(false);
    expect(envelope.planningImpliesExecution).toBe(false);
    expect(envelope.includeRi).toBe(false);
    expect(envelope.inventoryAssetCount).toBeGreaterThan(0);

    const validated = validateReassessEvidenceEnvelope(
      JSON.parse(JSON.stringify(envelope)),
    );
    expect(validated.ok).toBe(true);
    expect(validated.issues).toEqual([]);
  });

  it("rejects envelopes that invent READY or Exit Met seals", () => {
    const bad = {
      schemaId: CRI_REASSESS_EVIDENCE_SCHEMA_ID,
      mission: CRI_REASSESS_EVIDENCE_MISSION,
      reassessId: "CRI-DISCOVERY-REASSESS-01",
      reassessmentImpliesIngestionReady: false,
      continuousIngestionReady: true,
      readinessClaim: null,
      organizationalConfirmed: false,
      mergesDualInventory: false,
      planningImpliesExecution: false,
      forbiddenReadinessToken: "CONTINUOUS_INGESTION_READY",
      claimsExit5Met: false,
      claimsExit6Met: true,
      inventoryAssetCount: 1,
      planWaveCount: 1,
      correlatedAssetIds: ["a"],
      includeRi: false,
      honestyBanners: ["ok"],
      limitations: ["ok"],
    };
    const validated = validateReassessEvidenceEnvelope(bad);
    expect(validated.ok).toBe(false);
    expect(validated.issues.some((i) => i.includes("continuousIngestionReady"))).toBe(
      true,
    );
    expect(validated.issues.some((i) => i.includes("claimsExit6Met"))).toBe(true);
  });
});

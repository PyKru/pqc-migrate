import { describe, expect, it } from "vitest";
import {
  deduplicateAssets,
  explainMigrationPriority,
} from "../../../discovery";

describe("P1 identity + provenance", () => {
  it("preserves observation ids and surfaces subject conflicts", () => {
    const assets = deduplicateAssets(
      [
        {
          observationId: "o1",
          provisionalId: "1",
          asset: {
            assetType: "certificate",
            fingerprintSha256: "same",
            algorithm: "RSA",
            subject: "CN=A",
            roles: ["certificate-authentication"],
            discoverySources: ["certificates"],
            observationKind: "DIRECTLY_OBSERVED",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 80,
            classificationReasons: [],
            evidence: [],
          },
        },
        {
          observationId: "o2",
          provisionalId: "2",
          asset: {
            assetType: "certificate",
            fingerprintSha256: "same",
            algorithm: "RSA",
            subject: "CN=B",
            roles: ["tls"],
            discoverySources: ["tls-endpoint"],
            observationKind: "INFERRED",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 50,
            classificationReasons: [],
            evidence: [],
          },
        },
      ],
      new Date().toISOString(),
    );
    expect(assets).toHaveLength(1);
    expect(assets[0]!.observationIds).toEqual(["o1", "o2"]);
    expect(assets[0]!.subject).toBe("CN=A");
    expect(assets[0]!.conflicts?.some((c) => c.includes("subject"))).toBe(true);
  });

  it("explainMigrationPriority keeps confidence separate from priority", () => {
    const rec = explainMigrationPriority({
      assetId: "x",
      assetType: "source-reference",
      algorithm: "ECDSA",
      roles: ["digital-signature"],
      discoverySources: ["source-code"],
      firstObservedAt: "",
      lastObservedAt: "",
      evidence: [
        {
          collectorId: "source-code",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "static",
          observationKind: "UNKNOWN",
          sourceReference: "f",
          confidence: 0.1,
        },
      ],
      observationIds: ["o"],
      observationKind: "UNKNOWN",
      detectionCategory: "COMMENT_MATCH",
      quantumClassification: "UNKNOWN",
      migrationPriority: 5,
      classificationReasons: ["comment only"],
      relatedAssetIds: [],
    });
    expect(rec.action).toBe("insufficient-evidence");
    expect(rec.unknowns.length).toBeGreaterThan(0);
    expect(rec.priority).toBe(5);
  });
});

import { describe, expect, it } from "vitest";
import {
  classifyQuantum,
  computeAssetId,
  deduplicateAssets,
  familyOf,
} from "../../../discovery";
// classifyQuantum used for comment-priority regression (ADV-DISC-003)

describe("discovery classify + identity", () => {
  it("distinguishes quantum-vulnerable PK from symmetric and hash", () => {
    expect(
      classifyQuantum({
        algorithm: "RSA",
        roles: ["certificate-authentication"],
        observationKind: "DIRECTLY_OBSERVED",
        keySize: 2048,
      }).classification,
    ).toBe("QUANTUM_VULNERABLE");
    expect(
      classifyQuantum({
        algorithm: "AES-256-GCM",
        roles: ["bulk-encryption"],
        observationKind: "PARSED_FROM_SOURCE",
      }).classification,
    ).toBe("QUANTUM_IMPACT_REDUCED_STRENGTH");
    expect(
      classifyQuantum({
        algorithm: "SHA-256",
        roles: ["hashing"],
        observationKind: "PARSED_FROM_SOURCE",
      }).classification,
    ).toBe("NOT_APPLICABLE");
    expect(
      classifyQuantum({
        algorithm: "ML-KEM-768",
        roles: ["key-encapsulation"],
        observationKind: "PARSED_FROM_SOURCE",
      }).classification,
    ).toBe("QUANTUM_RESISTANT");
  });

  it("familyOf maps common names", () => {
    expect(familyOf("RSA-2048")).toBe("RSA");
    expect(familyOf("EC-prime256v1")).toBe("ECC");
    expect(familyOf("ML-DSA-65")).toBe("ML-DSA");
  });

  it("deduplicates by stable fingerprint identity", () => {
    const now = new Date().toISOString();
    const assets = deduplicateAssets(
      [
        {
          observationId: "obs-a",
          provisionalId: "a",
          asset: {
            assetType: "certificate",
            fingerprintSha256: "abc",
            algorithm: "RSA",
            roles: ["certificate-authentication"],
            discoverySources: ["certificates"],
            observationKind: "DIRECTLY_OBSERVED",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 80,
            classificationReasons: ["r1"],
            evidence: [],
          },
        },
        {
          observationId: "obs-b",
          provisionalId: "b",
          asset: {
            assetType: "certificate",
            fingerprintSha256: "abc",
            algorithm: "RSA",
            roles: ["tls"],
            discoverySources: ["tls-endpoint"],
            observationKind: "INFERRED",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 50,
            classificationReasons: ["r2"],
            evidence: [],
          },
        },
      ],
      now,
    );
    expect(assets).toHaveLength(1);
    expect(assets[0]!.discoverySources.sort()).toEqual([
      "certificates",
      "tls-endpoint",
    ]);
    expect(assets[0]!.observationKind).toBe("DIRECTLY_OBSERVED");
    expect(assets[0]!.migrationPriority).toBe(80);
    expect(assets[0]!.observationIds).toEqual(["obs-a", "obs-b"]);
    expect(
      computeAssetId({
        assetType: "certificate",
        fingerprintSha256: "abc",
      }),
    ).toBe(assets[0]!.assetId);
  });

  it("caps migration priority for comment-only detections", () => {
    expect(
      classifyQuantum({
        algorithm: "ECDSA",
        roles: ["digital-signature"],
        observationKind: "UNKNOWN",
        detectionCategory: "COMMENT_MATCH",
      }).migrationPriority,
    ).toBeLessThanOrEqual(10);
  });
});

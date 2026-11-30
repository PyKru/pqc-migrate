/**
 * E2E-EXP-01 — evidence integrity on the exposure decision trust path.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  assessExposures,
  type CryptographicFinding,
  type InventoryMatch,
} from "../../../intelligence";
import type { CryptographicAsset } from "../../../discovery/types";
import {
  createVerifiedArtifactSnapshot,
  assertSnapshotDigestIntact,
  buildPassiveArtifactManifest,
  verifyPassiveArtifactManifest,
  mintInventoryCustodyReceiptForArtifact,
} from "../../../discovery";
import type { NormalizedPassiveEvent } from "../../../discovery/collectors/passive-network/types";

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function baseFinding(overrides?: Partial<CryptographicFinding>): CryptographicFinding {
  return {
    id: "find-rsa-dep",
    title: "RSA deprecation guidance",
    summary: "Synthetic standards deprecation for RSA TLS certificates.",
    sourceReferences: [],
    findingType: "standards-deprecation",
    attackModel: {
      classicalAttacker: true,
      quantumAttacker: true,
      passive: true,
      active: false,
      offline: true,
      online: false,
      asymptotic: false,
      concrete: true,
      demonstrated: true,
      complexityNotes: [],
    },
    securityImpact: "Harvest-now decrypt-later risk for classical public-key TLS.",
    relationships: [
      {
        strength: "DIRECTLY_AFFECTS",
        targetKind: "primitive",
        targetId: "rsa",
        rationale: "RSA public-key authentication in TLS",
        evidenceRefs: ["synth"],
        inventoryProperty: "certificatePublicKeyAlgorithm",
      },
    ],
    applicabilityConditions: [],
    status: "CLAIM_EXTRACTED",
    confidence: { level: "high", rationale: ["Synthetic lab fixture."] },
    knowledgeBaseVersion: "kb-2026.11.0",
    synthetic: true,
    ...overrides,
  };
}

function passiveAsset(sourcePath: string, hash: string): CryptographicAsset {
  return {
    assetId: "asset-passive-tls",
    assetType: "tls-endpoint",
    algorithm: "RSA",
    certificatePublicKeyAlgorithm: "rsaEncryption",
    roles: ["tls"],
    fingerprintSha256: "aa".repeat(32),
    endpoint: "trust.example:443",
    discoverySources: ["passive-network:zeek"],
    firstObservedAt: "2026-01-01T00:00:00.000Z",
    lastObservedAt: "2026-01-01T00:00:00.000Z",
    evidence: [
      {
        collectorId: "passive-network",
        collectorVersion: "0.1.0",
        runId: "r1",
        observedAt: "2026-01-01T00:00:00.000Z",
        scopeId: "passive-telemetry",
        method: "zeek:tls-handshake",
        observationKind: "PARSED_FROM_TELEMETRY",
        sourceReference: sourcePath,
        contentFingerprint: hash,
        confidence: 0.9,
        notes: [],
      },
    ],
    observationIds: ["obs-1"],
    observationKind: "PARSED_FROM_TELEMETRY",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 80,
    classificationReasons: [],
    relatedAssetIds: [],
    metadata: {
      sourceArtifactHash: hash,
      sourceArtifactByteLength: "32",
      passiveProvider: "zeek",
    },
  };
}

function strongMatch(assetId: string): InventoryMatch {
  return {
    matchId: "m1",
    findingId: "find-rsa-dep",
    assetId,
    observationIds: ["obs-1"],
    matchingRule: "certificatePublicKeyAlgorithm:rsa",
    rationale: "Certificate public key is RSA.",
    relationshipStrength: "DIRECTLY_AFFECTS",
    observationKind: "PARSED_FROM_TELEMETRY",
    confidence: { level: "high", rationale: ["Direct telemetry."] },
    unresolvedQuestions: [],
  };
}

describe("E2E-EXP-01 evidence trust boundary", () => {
  it("intact snapshot + integrity check allows CONFIRMED_AFFECTED", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "e2e-exp-01-"));
    const file = path.join(dir, "ssl.log");
    const body = "synthetic-intact-zeek-line\n";
    writeFileSync(file, body);
    const hash = sha256(body);

    const snap = await createVerifiedArtifactSnapshot(file, {
      expectedSha256: hash,
      expectedByteLength: Buffer.byteLength(body),
    });
    expect(snap.status).toBe("INTACT");
    expect(assertSnapshotDigestIntact(snap).ok).toBe(true);

    const asset = passiveAsset(file, hash);
    const custody = mintInventoryCustodyReceiptForArtifact(file);
    const exposures = assessExposures([baseFinding()], [strongMatch(asset.assetId)], {
      assets: [asset],
      inventoryCustodyReceipts: [custody],
      artifactIntegrity: [
        {
          sourcePath: file,
          expectedSha256: hash,
          expectedByteLength: Buffer.byteLength(body),
          currentSha256: snap.sha256,
          currentByteLength: snap.byteLength,
          status: "INTACT",
          checkedAt: snap.verifiedAt,
          detail: "Re-hashed artifact matches ingestion digest.",
        },
      ],
    });
    expect(exposures).toHaveLength(1);
    expect(exposures[0]!.state).toBe("CONFIRMED_AFFECTED");
    expect(exposures[0]!.evidenceTrust?.trusted).toBe(true);
  });

  it("omitting integrity for passive evidence blocks CONFIRMED (no bypass)", () => {
    const asset = passiveAsset("/tmp/never-verified.log", "deadbeef");
    const exposures = assessExposures([baseFinding()], [strongMatch(asset.assetId)], {
      assets: [asset],
      // intentionally no artifactIntegrity
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");
    expect(exposures[0]!.evidenceTrust?.trusted).toBe(false);
    // Authoritative re-hash of a missing path yields MISSING (failure), not a trusted label.
    expect(
      exposures[0]!.evidenceTrust?.decisionConstraint ===
        "integrity-failure-blocks-decisive-state" ||
        exposures[0]!.evidenceTrust?.decisionConstraint ===
          "integrity-unverified-blocks-decisive-state",
    ).toBe(true);
    expect(exposures[0]!.missingEvidence.some((m) => /integrity|UNVERIFIED|INTACT|MISSING/i.test(m))).toBe(
      true,
    );
  });

  it("MODIFIED artifact blocks decisive states", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "e2e-exp-01-mod-"));
    const file = path.join(dir, "ssl.log");
    const original = "original-bytes\n";
    writeFileSync(file, original);
    const expected = sha256(original);

    writeFileSync(file, "mutated-bytes-XXXX\n");
    const snap = await createVerifiedArtifactSnapshot(file, {
      expectedSha256: expected,
      expectedByteLength: Buffer.byteLength(original),
    });
    expect(["MODIFIED", "SUBSTITUTED", "TRUNCATED"]).toContain(snap.status);

    const asset = passiveAsset(file, expected);
    const exposures = assessExposures([baseFinding()], [strongMatch(asset.assetId)], {
      assets: [asset],
      artifactIntegrity: [
        {
          sourcePath: file,
          expectedSha256: expected,
          status: snap.status,
          currentSha256: snap.sha256,
          currentByteLength: snap.byteLength,
          checkedAt: snap.verifiedAt,
          detail: snap.detail,
        },
      ],
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");
    expect(exposures[0]!.evidenceTrust?.trusted).toBe(false);
  });

  it("MISSING artifact blocks decisive states", async () => {
    const missing = path.join(tmpdir(), `e2e-exp-01-missing-${Date.now()}.log`);
    const expected = sha256("gone");
    const snap = await createVerifiedArtifactSnapshot(missing, {
      expectedSha256: expected,
    });
    expect(snap.status).toBe("MISSING");

    const asset = passiveAsset(missing, expected);
    const exposures = assessExposures([baseFinding()], [strongMatch(asset.assetId)], {
      assets: [asset],
      artifactIntegrity: [
        {
          sourcePath: missing,
          expectedSha256: expected,
          status: "MISSING",
          checkedAt: snap.verifiedAt,
          detail: snap.detail,
        },
      ],
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");
  });

  it("TRUNCATED vs SUBSTITUTED remain distinct on snapshot", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "e2e-exp-01-len-"));
    const file = path.join(dir, "ssl.log");
    const original = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    writeFileSync(file, original);
    const expected = sha256(original);
    const expectedLen = Buffer.byteLength(original);

    writeFileSync(file, "SHORT");
    const trunc = await createVerifiedArtifactSnapshot(file, {
      expectedSha256: expected,
      expectedByteLength: expectedLen,
    });
    expect(trunc.status).toBe("TRUNCATED");

    writeFileSync(file, "ABCDEFGHIJKLMNOPQRSTUVWXYZ____EXTRA");
    const subst = await createVerifiedArtifactSnapshot(file, {
      expectedSha256: expected,
      expectedByteLength: expectedLen,
    });
    expect(subst.status).toBe("SUBSTITUTED");
  });

  it("in-memory snapshot mutation is detected (TOCTOU buffer guard)", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "e2e-exp-01-buf-"));
    const file = path.join(dir, "ssl.log");
    const body = "stable\n";
    writeFileSync(file, body);
    const hash = sha256(body);
    const snap = await createVerifiedArtifactSnapshot(file, { expectedSha256: hash });
    expect(snap.status).toBe("INTACT");
    snap.bytes.write("X");
    expect(assertSnapshotDigestIntact(snap).ok).toBe(false);
  });

  it("path mutation after snapshot does not change already-verified bytes", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "e2e-exp-01-toc-"));
    const file = path.join(dir, "ssl.log");
    const body = "before-mutation\n";
    writeFileSync(file, body);
    const hash = sha256(body);
    const snap = await createVerifiedArtifactSnapshot(file, { expectedSha256: hash });
    writeFileSync(file, "after-mutation-on-disk\n");
    expect(snap.sha256).toBe(hash);
    expect(assertSnapshotDigestIntact(snap).ok).toBe(true);
    expect(snap.bytes.toString("utf8")).toBe(body);
  });

  it("NOT_AFFECTED is also blocked when integrity fails", () => {
    const asset = passiveAsset("/tmp/unver.log", "abc");
    const match: InventoryMatch = {
      ...strongMatch(asset.assetId),
      relationshipStrength: "NOT_APPLICABLE",
      rationale: "Wrong parameter set",
    };
    const exposures = assessExposures([baseFinding()], [match], {
      assets: [asset],
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");
    expect(
      exposures[0]!.applicabilityNotes.some((n) =>
        /Integrity gate replaced decisive state NOT_AFFECTED/.test(n),
      ),
    ).toBe(true);
  });

  it("non-passive assets do not require artifact integrity", () => {
    const asset: CryptographicAsset = {
      assetId: "asset-cert",
      assetType: "certificate",
      algorithm: "RSA",
      certificatePublicKeyAlgorithm: "rsaEncryption",
      roles: ["certificate-authentication"],
      discoverySources: ["certificates"],
      firstObservedAt: "t",
      lastObservedAt: "t",
      evidence: [
        {
          collectorId: "certificates",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "x509-parse",
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: "certs/server.pem",
          confidence: 0.95,
          notes: [],
        },
      ],
      observationIds: ["o"],
      observationKind: "DIRECTLY_OBSERVED",
      quantumClassification: "QUANTUM_VULNERABLE",
      migrationPriority: 80,
      classificationReasons: [],
      relatedAssetIds: [],
    };
    const match: InventoryMatch = {
      matchId: "m",
      findingId: "find-rsa-dep",
      assetId: asset.assetId,
      observationIds: ["o"],
      matchingRule: "certificatePublicKeyAlgorithm:rsa",
      rationale: "Certificate public key is RSA.",
      relationshipStrength: "DIRECTLY_AFFECTS",
      observationKind: "DIRECTLY_OBSERVED",
      confidence: { level: "high", rationale: ["Parsed certificate."] },
      unresolvedQuestions: [],
    };
    const exposures = assessExposures([baseFinding()], [match], {
      assets: [asset],
    });
    expect(exposures[0]!.state).toBe("CONFIRMED_AFFECTED");
    expect(exposures[0]!.evidenceTrust?.required).toBe(false);
  });

  it("manifest verify + assess path: substituted artifact never confirms", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "e2e-exp-01-man-"));
    mkdirSync(dir, { recursive: true });
    const file = path.join(dir, "conn.log");
    const body = '{"ts":1}\n';
    writeFileSync(file, body);
    const hash = sha256(body);
    const events: NormalizedPassiveEvent[] = [
      {
        eventId: "e1",
        provider: "zeek",
        eventType: "flow",
        observedAt: "2026-01-01T00:00:00.000Z",
        connection: {
          destinationAddress: "10.0.0.1",
          destinationPort: 443,
        },
        source: {
          provider: "zeek",
          sourcePath: file,
          sourceArtifactHash: hash,
          sourceArtifactByteLength: Buffer.byteLength(body),
          ingestedAt: "2026-01-01T00:00:00.000Z",
          parserVersion: "passive-parser-1.0.0",
          normalizerVersion: "passive-norm-1.0.0",
        },
        cryptographicEvidence: false,
        limitations: [],
      },
    ];
    const manifest = buildPassiveArtifactManifest(events, "2026-01-01T00:00:00.000Z");
    writeFileSync(file, '{"ts":2,"mutated":true}\n');
    const report = await verifyPassiveArtifactManifest(manifest);
    expect(report.allIntact).toBe(false);

    const asset = passiveAsset(file, hash);
    const exposures = assessExposures([baseFinding()], [strongMatch(asset.assetId)], {
      assets: [asset],
      artifactIntegrity: report.checks,
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");
  });
});

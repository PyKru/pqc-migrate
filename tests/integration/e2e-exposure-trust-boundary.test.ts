/**
 * Cross-track E2E-EXP-01 + 02 + 03 synthetic scenario.
 * All fixtures are synthetic lab data — not an organizational assessment.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  runDiscovery,
  createVerifiedArtifactSnapshot,
  verifyPassiveArtifactManifest,
  buildPassiveArtifactManifest,
  mintInventoryCustodyReceiptForArtifact,
} from "../../discovery";
import {
  assessExposures,
  matchFindingsToInventory,
  generateRecommendations,
  type CryptographicFinding,
} from "../../intelligence";
import {
  authorizeFromRecommendation,
  runAssuranceMigration,
  verifyAssuranceStore,
} from "../../migration/assurance";

const SHARED_FP =
  "dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd";

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function rsaFinding(): CryptographicFinding {
  return {
    id: "synth-find-rsa-cert-pk",
    title: "Synthetic RSA certificate public-key deprecation",
    summary: "Lab-only standards-style deprecation for RSA certificate PK.",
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
      complexityNotes: ["synthetic"],
    },
    securityImpact: "Harvest-now decrypt-later for classical certificate PK.",
    relationships: [
      {
        strength: "DIRECTLY_AFFECTS",
        targetKind: "primitive",
        targetId: "prim-rsa",
        rationale: "RSA certificate public key",
        evidenceRefs: ["synth"],
        inventoryProperty: "certificatePublicKeyAlgorithm",
      },
    ],
    applicabilityConditions: [],
    status: "CLAIM_EXTRACTED",
    confidence: { level: "high", rationale: ["Synthetic fixture."] },
    knowledgeBaseVersion: "kb-2026.11.0",
    synthetic: true,
  };
}

describe("cross-track E2E exposure trust boundary", () => {
  it("shared-cert services + intact evidence → bound migration; mutation and substitution fail", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "e2e-trust-x-"));
    const bodyA = JSON.stringify({
      uid: "Cx1",
      version: "TLSv13",
      cipher: "TLS_AES_128_GCM_SHA256",
      curve: "X25519",
      server_name: "alpha.lab",
      established: true,
      server_key_alg: "rsaEncryption",
      cert_chain_fps: SHARED_FP,
      "id.resp_h": "10.9.0.1",
      "id.resp_p": 443,
      ts: "1717200000.1",
    });
    const bodyB = JSON.stringify({
      uid: "Cx2",
      version: "TLSv13",
      cipher: "TLS_AES_128_GCM_SHA256",
      curve: "X25519MLKEM768",
      server_name: "beta.lab",
      established: true,
      server_key_alg: "rsaEncryption",
      cert_chain_fps: SHARED_FP,
      "id.resp_h": "10.9.0.2",
      "id.resp_p": 443,
      ts: "1717200001.1",
    });
    const file = path.join(dir, "ssl.log");
    const content = `${bodyA}\n${bodyB}\n`;
    writeFileSync(file, content);
    const expectedHash = sha256(content);

    // E2E-EXP-01 positive: verified snapshot intact
    const snap = await createVerifiedArtifactSnapshot(file, {
      expectedSha256: expectedHash,
      expectedByteLength: Buffer.byteLength(content),
    });
    expect(snap.status).toBe("INTACT");

    const inv = await runDiscovery({
      filesystemRoots: [],
      passiveTelemetryRoots: [dir],
      includeCollectors: ["passive-network"],
    });

    // E2E-EXP-02: two services + shared certificate
    const services = inv.assets.filter((a) => a.assetType === "tls-endpoint");
    const certs = inv.assets.filter((a) => a.assetType === "certificate");
    expect(services.length).toBe(2);
    expect(new Set(services.map((s) => s.assetId)).size).toBe(2);
    expect(certs.some((c) => c.fingerprintSha256 === SHARED_FP)).toBe(true);

    const target = services.find((s) => (s.endpoint ?? "").includes("alpha.lab"))!;
    expect(target).toBeTruthy();

    const finding = rsaFinding();
    // Auto-match from telemetry cert-PK tokens is medium confidence by design;
    // construct a high-confidence inventory match against the discovered asset
    // so the cross-track test can exercise the CONFIRMED → integrity gate path.
    const auto = matchFindingsToInventory([finding], [target]);
    expect(auto.length).toBeGreaterThan(0);
    const matches = [
      {
        ...auto[0]!,
        confidence: { level: "high" as const, rationale: ["Synthetic strong match for trust-boundary demo."] },
        relationshipStrength: "DIRECTLY_AFFECTS" as const,
        observationKind: "PARSED_FROM_TELEMETRY",
      },
    ];

    const integrity = [
      {
        sourcePath: file,
        expectedSha256: expectedHash,
        expectedByteLength: Buffer.byteLength(content),
        currentSha256: snap.sha256,
        currentByteLength: snap.byteLength,
        status: "INTACT" as const,
        checkedAt: snap.verifiedAt,
        detail: snap.detail,
      },
    ];

    const custody = mintInventoryCustodyReceiptForArtifact(file);
    const exposures = assessExposures([finding], matches, {
      assets: [target],
      artifactIntegrity: integrity,
      inventoryCustodyReceipts: [custody],
    });
    const exposure = exposures.find((e) => e.assetId === target.assetId)!;
    expect(exposure.state).toBe("CONFIRMED_AFFECTED");
    expect(exposure.evidenceTrust?.trusted).toBe(true);

    const recs = generateRecommendations([finding], [exposure], [target]);
    const rec = recs.find((r) => r.assetId === target.assetId)!;
    expect(rec.exposureAssessmentId).toBe(exposure.assessmentId);

    // E2E-EXP-03 positive binding
    const binding = authorizeFromRecommendation({
      assessment: {
        assessmentId: exposure.assessmentId,
        assetId: exposure.assetId,
        findingId: exposure.findingId,
      },
      recommendation: {
        id: rec.id,
        exposureAssessmentId: rec.exposureAssessmentId,
        assetId: rec.assetId,
        findingId: rec.findingId,
      },
      synthetic: true,
      boundAt: "2026-11-30T00:00:00.000Z",
    });

    const mig = runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "e2e-trust-mig-")),
      operationId: "op-alpha-rsa",
      plaintext: "synthetic-alpha-migration",
      subjectBinding: binding,
    });
    expect(mig.status).toBe("completed");

    const verified = verifyAssuranceStore({
      storePath: mig.storePath,
      expectedOperationId: "op-alpha-rsa",
      expectedAssessmentId: exposure.assessmentId,
      expectedAssetId: target.assetId,
      expectedFindingId: finding.id,
    });
    expect(verified.outcome).toBe("verification_true");

    // Negative: asset substitution at verify
    const other = services.find((s) => s.assetId !== target.assetId)!;
    const sub = verifyAssuranceStore({
      storePath: mig.storePath,
      expectedOperationId: "op-alpha-rsa",
      expectedAssessmentId: exposure.assessmentId,
      expectedAssetId: other.assetId,
    });
    expect(sub.ok).toBe(false);

    // Negative: mutated artifact cannot confirm
    writeFileSync(file, content + "MUTATED\n");
    const badSnap = await createVerifiedArtifactSnapshot(file, {
      expectedSha256: expectedHash,
      expectedByteLength: Buffer.byteLength(content),
    });
    expect(badSnap.status).not.toBe("INTACT");
    const blocked = assessExposures([finding], matches, {
      assets: [target],
      artifactIntegrity: [
        {
          sourcePath: file,
          expectedSha256: expectedHash,
          status: badSnap.status,
          currentSha256: badSnap.sha256,
          currentByteLength: badSnap.byteLength,
          checkedAt: badSnap.verifiedAt,
          detail: badSnap.detail,
        },
      ],
    });
    expect(blocked[0]!.state).toBe("UNKNOWN");

    // Manifest path also rejects mutation
    const events = [
      {
        eventId: "e",
        provider: "zeek" as const,
        eventType: "tls-handshake" as const,
        cryptographicEvidence: true,
        source: {
          provider: "zeek" as const,
          sourcePath: file,
          sourceArtifactHash: expectedHash,
          sourceArtifactByteLength: Buffer.byteLength(content),
          ingestedAt: "2026-01-01T00:00:00.000Z",
          parserVersion: "passive-parser-1.0.0",
          normalizerVersion: "passive-norm-1.0.0",
        },
        connection: {},
        limitations: [] as string[],
      },
    ];
    const manifest = buildPassiveArtifactManifest(events, "2026-01-01T00:00:00.000Z");
    const report = await verifyPassiveArtifactManifest(manifest);
    expect(report.allIntact).toBe(false);
  });
});

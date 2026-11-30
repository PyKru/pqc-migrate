/**
 * TB-REV-02-R2 adversarial matrix: authoritative provenance controls integrity,
 * not mutable observationKind / downstream classification.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  assessExposures,
  reassessAgainstInventory,
  type CryptographicFinding,
  type InventoryMatch,
} from "../../../intelligence";
import type { CryptographicAsset } from "../../../discovery/types";
import { createVerifiedArtifactSnapshotSync } from "../../../discovery/collectors/passive-network/verified-snapshot";
import { mintInventoryCustodyReceiptForArtifact } from "../../../discovery/inventory-custody";
import {
  labSubjectBinding,
  runAssuranceMigration,
  verifyAssuranceStore,
} from "../../../migration/assurance";

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function finding(id = "r2r2-find"): CryptographicFinding {
  return {
    id,
    title: "TB-REV-02-R2 synthetic",
    summary: "synthetic",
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
    securityImpact: "synthetic",
    relationships: [
      {
        strength: "DIRECTLY_AFFECTS",
        targetKind: "primitive",
        targetId: "prim-rsa",
        rationale: "RSA",
        evidenceRefs: ["t"],
        inventoryProperty: "certificatePublicKeyAlgorithm",
      },
    ],
    applicabilityConditions: [],
    status: "CLAIM_EXTRACTED",
    confidence: { level: "high", rationale: ["t"] },
    knowledgeBaseVersion: "kb-2026.11.0",
    synthetic: true,
  };
}

function match(
  assetId: string,
  observationKind: InventoryMatch["observationKind"] = "PARSED_FROM_TELEMETRY",
): InventoryMatch {
  return {
    matchId: "m",
    findingId: "r2r2-find",
    assetId,
    observationIds: ["o1"],
    matchingRule: "certificatePublicKeyAlgorithm:rsa",
    rationale: "RSA",
    relationshipStrength: "DIRECTLY_AFFECTS",
    observationKind,
    confidence: { level: "high", rationale: ["t"] },
    unresolvedQuestions: [],
  };
}

function boundAsset(
  file: string,
  hash: string,
  overrides: Partial<CryptographicAsset> = {},
): CryptographicAsset {
  const base: CryptographicAsset = {
    assetId: "asset-r2r2",
    assetType: "tls-endpoint",
    certificatePublicKeyAlgorithm: "rsaEncryption",
    algorithm: "RSA",
    roles: ["tls"],
    discoverySources: ["passive-network:zeek-ssl"],
    evidence: [
      {
        collectorId: "passive-network",
        collectorVersion: "0.1.0",
        runId: "r",
        observedAt: "t",
        scopeId: "s",
        method: "zeek:tls-handshake",
        observationKind: "PARSED_FROM_TELEMETRY",
        sourceReference: file,
        contentFingerprint: hash,
        confidence: 0.9,
        notes: [],
      },
    ],
    observationIds: ["o1"],
    observationKind: "PARSED_FROM_TELEMETRY",
    firstObservedAt: "t",
    lastObservedAt: "t",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 80,
    classificationReasons: [],
    relatedAssetIds: [],
    metadata: {
      sourceArtifactHash: hash,
      sourceArtifactByteLength: String(Buffer.byteLength("intact\n")),
    },
  };
  return { ...base, ...overrides, evidence: overrides.evidence ?? base.evidence };
}

function tmpFile(body = "intact\n"): { dir: string; file: string; hash: string } {
  const dir = mkdtempSync(path.join(tmpdir(), "r2r2-"));
  const file = path.join(dir, "ssl.log");
  writeFileSync(file, body);
  return { dir, file, hash: sha256(body) };
}

describe("TB-REV-02-R2 A — direct reproduction", () => {
  it("R2-01: match observationKind rewrite to DIRECTLY_OBSERVED cannot skip integrity", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mutated\n");
    const a = boundAsset(file, hash);
    const out = assessExposures([finding()], [match(a.assetId, "DIRECTLY_OBSERVED")], {
      assets: [a],
    });
    expect(out[0]!.evidenceTrust?.required).toBe(true);
    expect(out[0]!.state).toBe("UNKNOWN");
    expect(out[0]!.evidenceTrust?.trusted).toBe(false);
  });

  it("R2-02: asset-level observationKind rewrite cannot skip integrity", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mutated\n");
    const a = boundAsset(file, hash, {
      observationKind: "DIRECTLY_OBSERVED",
      discoverySources: ["active"],
      evidence: [
        {
          collectorId: "active",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "active-probe",
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: file,
          contentFingerprint: hash,
          confidence: 0.9,
          notes: [],
        },
      ],
    });
    // Keep match as telemetry — asset rewritten
    const out = assessExposures([finding()], [match(a.assetId)], { assets: [a] });
    expect(out[0]!.evidenceTrust?.required).toBe(true);
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-03: contradictory match+asset rewrites still require integrity", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mutated\n");
    const a = boundAsset(file, hash, {
      observationKind: "DIRECTLY_OBSERVED",
      discoverySources: [],
      evidence: [
        {
          collectorId: "x",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "other",
          observationKind: "UNKNOWN",
          sourceReference: file,
          contentFingerprint: hash,
          confidence: 0.9,
          notes: [],
        },
      ],
    });
    const out = assessExposures(
      [finding()],
      [match(a.assetId, "DIRECTLY_OBSERVED")],
      { assets: [a] },
    );
    expect(out[0]!.evidenceTrust?.required).toBe(true);
    expect(out[0]!.state).toBe("UNKNOWN");
  });
});

describe("TB-REV-02-R2 B — forged provenance and trust metadata", () => {
  it("R2-04: forged DIRECTLY_OBSERVED cannot promote when binding exists", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const a = boundAsset(file, hash, { observationKind: "DIRECTLY_OBSERVED" });
    const out = assessExposures(
      [finding()],
      [match(a.assetId, "DIRECTLY_OBSERVED")],
      { assets: [a] },
    );
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-05: forged INTACT status ignored when bytes diverged", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const a = boundAsset(file, hash, {
      observationKind: "DIRECTLY_OBSERVED",
      discoverySources: [],
      evidence: [
        {
          collectorId: "x",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "x",
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: file,
          contentFingerprint: hash,
          confidence: 0.9,
          notes: [],
        },
      ],
    });
    const out = assessExposures(
      [finding()],
      [match(a.assetId, "DIRECTLY_OBSERVED")],
      {
        assets: [a],
        artifactIntegrity: [
          {
            sourcePath: file,
            expectedSha256: hash,
            status: "INTACT",
            currentSha256: hash,
            checkedAt: "t",
            detail: "forged",
          },
        ],
      },
    );
    expect(out[0]!.state).toBe("UNKNOWN");
    expect(out[0]!.evidenceTrust?.artifactChecks[0]?.authoritative).toBe(true);
  });

  it("R2-06: provenance/path substitution with stale digest fails", () => {
    const { dir, file, hash } = tmpFile();
    const other = path.join(dir, "other.log");
    writeFileSync(other, "other\n");
    writeFileSync(file, "mut\n");
    const a = boundAsset(file, hash);
    a.evidence[0]!.sourceReference = other;
    const out = assessExposures([finding()], [match(a.assetId)], { assets: [a] });
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-07: observation id rewrite does not waive integrity binding", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const a = boundAsset(file, hash);
    const m = match(a.assetId, "DIRECTLY_OBSERVED");
    m.observationIds = ["substituted-obs"];
    const out = assessExposures([finding()], [m], { assets: [a] });
    expect(out[0]!.evidenceTrust?.required).toBe(true);
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-08: missing provenance paths with telemetry match fails closed", () => {
    const { file, hash } = tmpFile();
    const a = boundAsset(file, hash);
    delete (a.evidence[0] as { sourceReference?: string }).sourceReference;
    delete a.metadata!.sourceArtifactHash;
    const out = assessExposures([finding()], [match(a.assetId)], { assets: [a] });
    expect(out[0]!.state).toBe("UNKNOWN");
    expect(out[0]!.evidenceTrust?.trusted).toBe(false);
  });

  it("R2-09: contradictory provenance — direct claim + passive method still requires integrity", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const a = boundAsset(file, hash, {
      observationKind: "DIRECTLY_OBSERVED",
      discoverySources: ["active"],
      evidence: [
        {
          collectorId: "active",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "zeek:tls-handshake",
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: file,
          contentFingerprint: hash,
          confidence: 0.9,
          notes: [],
        },
      ],
    });
    const out = assessExposures(
      [finding()],
      [match(a.assetId, "DIRECTLY_OBSERVED")],
      { assets: [a] },
    );
    expect(out[0]!.evidenceTrust?.required).toBe(true);
    expect(out[0]!.state).toBe("UNKNOWN");
  });
});

describe("TB-REV-02-R2 C — serialization and persistence", () => {
  it("R2-10: JSON mutation of observationKind cannot skip integrity", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const original = boundAsset(file, hash);
    const roundTrip = JSON.parse(JSON.stringify(original)) as CryptographicAsset;
    roundTrip.observationKind = "DIRECTLY_OBSERVED";
    for (const ev of roundTrip.evidence) ev.observationKind = "DIRECTLY_OBSERVED";
    const m = JSON.parse(
      JSON.stringify(match(roundTrip.assetId, "DIRECTLY_OBSERVED")),
    ) as InventoryMatch;
    const out = assessExposures([finding()], [m], { assets: [roundTrip] });
    expect(out[0]!.state).toBe("UNKNOWN");
    expect(out[0]!.evidenceTrust?.required).toBe(true);
  });

  it("R2-11: persisted inventory classification mutation cannot override binding", () => {
    const { dir, file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const invPath = path.join(dir, "inv.json");
    writeFileSync(invPath, JSON.stringify(boundAsset(file, hash)));
    const loaded = JSON.parse(readFileSync(invPath, "utf8")) as CryptographicAsset;
    loaded.observationKind = "DIRECTLY_OBSERVED";
    loaded.discoverySources = [];
    loaded.evidence[0]!.observationKind = "DIRECTLY_OBSERVED";
    loaded.evidence[0]!.collectorId = "forged";
    const out = assessExposures(
      [finding()],
      [match(loaded.assetId, "DIRECTLY_OBSERVED")],
      { assets: [loaded] },
    );
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-12: reload after process-local serialize does not invent trusted evidence", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const blob = JSON.stringify({
      assets: [boundAsset(file, hash)],
      matches: [match("asset-r2r2", "DIRECTLY_OBSERVED")],
    });
    const parsed = JSON.parse(blob) as {
      assets: CryptographicAsset[];
      matches: InventoryMatch[];
    };
    const out = assessExposures([finding()], parsed.matches, {
      assets: parsed.assets,
    });
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-13: CBOM-like export/import shape cannot authorize without re-hash", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    // Simulate CBOM-ish round trip: flatten then rebuild asset with rewritten kind
    const exported = {
      components: [
        {
          type: "cryptographic-asset",
          bomRef: "asset-r2r2",
          properties: [
            { name: "observationKind", value: "DIRECTLY_OBSERVED" },
            { name: "sourceReference", value: file },
            { name: "contentFingerprint", value: hash },
            { name: "certificatePublicKeyAlgorithm", value: "rsaEncryption" },
          ],
        },
      ],
    };
    const props = Object.fromEntries(
      exported.components[0]!.properties.map((p) => [p.name, p.value]),
    );
    const imported = boundAsset(file, hash, {
      observationKind: props.observationKind as CryptographicAsset["observationKind"],
      discoverySources: [],
      evidence: [
        {
          collectorId: "cbom-import",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "cbom-import",
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: props.sourceReference!,
          contentFingerprint: props.contentFingerprint!,
          confidence: 0.5,
          notes: ["imported"],
        },
      ],
    });
    const out = assessExposures(
      [finding()],
      [match(imported.assetId, "DIRECTLY_OBSERVED")],
      { assets: [imported] },
    );
    expect(out[0]!.evidenceTrust?.required).toBe(true);
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-14: duplicate observations with conflicting classifications do not pick permissive skip", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const a = boundAsset(file, hash);
    a.evidence.push({
      collectorId: "active",
      collectorVersion: "0.1.0",
      runId: "r2",
      observedAt: "t",
      scopeId: "s",
      method: "active",
      observationKind: "DIRECTLY_OBSERVED",
      sourceReference: file,
      contentFingerprint: hash,
      confidence: 0.9,
      notes: [],
    });
    const out = assessExposures(
      [finding()],
      [
        match(a.assetId, "PARSED_FROM_TELEMETRY"),
        { ...match(a.assetId, "DIRECTLY_OBSERVED"), matchId: "m2" },
      ],
      { assets: [a] },
    );
    expect(out[0]!.evidenceTrust?.required).toBe(true);
    expect(out[0]!.state).toBe("UNKNOWN");
  });
});

describe("TB-REV-02-R2 D — replacement and replay", () => {
  it("R2-15: artifact substitution detected by re-hash", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "replaced-bytes\n");
    const out = assessExposures([finding()], [match("asset-r2r2")], {
      assets: [boundAsset(file, hash)],
    });
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-16: stale verification label replay after change blocked", () => {
    const { file, hash } = tmpFile();
    const snap = createVerifiedArtifactSnapshotSync(file, { expectedSha256: hash });
    writeFileSync(file, "changed\n");
    const out = assessExposures(
      [finding()],
      [match("asset-r2r2", "DIRECTLY_OBSERVED")],
      {
        assets: [boundAsset(file, hash)],
        artifactIntegrity: [
          {
            sourcePath: file,
            expectedSha256: hash,
            status: snap.status,
            currentSha256: snap.sha256,
            checkedAt: snap.verifiedAt,
            detail: "stale",
          },
        ],
      },
    );
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-17: assess re-hashes at decision (no stale pre-check authorizes)", () => {
    const { file, hash } = tmpFile();
    createVerifiedArtifactSnapshotSync(file, { expectedSha256: hash });
    writeFileSync(file, "race\n");
    const out = assessExposures([finding()], [match("asset-r2r2")], {
      assets: [boundAsset(file, hash)],
    });
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-18: cross-subject verify replay still rejected (TB-REV-03 intact)", () => {
    const binding = labSubjectBinding("r2r2-x");
    const run = runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "r2r2-x-")),
      operationId: "op-r2r2-x",
      plaintext: "x",
      subjectBinding: binding,
    });
    const reuse = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-r2r2-x",
      expectedAssetId: "other-asset",
    });
    expect(reuse.ok).toBe(false);
  });
});

describe("TB-REV-02-R2 E — alternate paths", () => {
  it("R2-19: assessExposures API path enforces binding", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const out = assessExposures(
      [finding()],
      [match("asset-r2r2", "DIRECTLY_OBSERVED")],
      { assets: [boundAsset(file, hash)] },
    );
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("R2-21: reassessment cannot promote unverified rewritten classification", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const a = boundAsset(file, hash, {
      observationKind: "DIRECTLY_OBSERVED",
      discoverySources: [],
      evidence: [
        {
          collectorId: "x",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "x",
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: file,
          contentFingerprint: hash,
          confidence: 0.9,
          notes: [],
        },
      ],
    });
    const result = reassessAgainstInventory(
      [finding()],
      [a],
      [],
      [],
      "r2r2-reassess",
    );
    const exp = result.exposures.find((e) => e.assetId === a.assetId);
    expect(exp?.evidenceTrust?.required).toBe(true);
    expect(exp?.state).not.toBe("CONFIRMED_AFFECTED");
  });
});

describe("TB-REV-02-R2 F — positive controls", () => {
  it("R2-23: valid bound evidence with intact artifact CONFIRMED", () => {
    const { file, hash } = tmpFile();
    const custody = mintInventoryCustodyReceiptForArtifact(file);
    const out = assessExposures([finding()], [match("asset-r2r2")], {
      assets: [boundAsset(file, hash)],
      inventoryCustodyReceipts: [custody],
    });
    expect(out[0]!.state).toBe("CONFIRMED_AFFECTED");
    expect(out[0]!.evidenceTrust?.trusted).toBe(true);
  });

  it("R2-24: legitimate DIRECTLY_OBSERVED without artifact digest remains usable", () => {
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
    const out = assessExposures([finding()], [match(asset.assetId, "DIRECTLY_OBSERVED")], {
      assets: [asset],
    });
    expect(out[0]!.state).toBe("CONFIRMED_AFFECTED");
    expect(out[0]!.evidenceTrust?.required).toBe(false);
  });

  it("R2-25: ambiguous UNKNOWN with binding stays gated (mutated → not CONFIRMED)", () => {
    const { file, hash } = tmpFile();
    writeFileSync(file, "mut\n");
    const a = boundAsset(file, hash, {
      observationKind: "UNKNOWN",
      discoverySources: [],
      evidence: [
        {
          collectorId: "unknown",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "import",
          observationKind: "UNKNOWN",
          sourceReference: file,
          contentFingerprint: hash,
          confidence: 0.4,
          notes: [],
        },
      ],
    });
    const out = assessExposures([finding()], [match(a.assetId, "UNKNOWN")], {
      assets: [a],
    });
    expect(out[0]!.evidenceTrust?.required).toBe(true);
    expect(out[0]!.evidenceTrust?.trusted).toBe(false);
    expect(out[0]!.state).not.toBe("CONFIRMED_AFFECTED");
  });
});

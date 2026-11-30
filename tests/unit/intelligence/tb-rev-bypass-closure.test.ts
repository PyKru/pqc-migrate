/**
 * TB-REV-01 / TB-REV-02 / TB-REV-03 bypass closure regressions + cross-track attacks.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { assessExposures, type CryptographicFinding, type InventoryMatch } from "../../../intelligence";
import type { CryptographicAsset } from "../../../discovery/types";
import { mintInventoryCustodyReceiptForArtifact } from "../../../discovery/inventory-custody";
import {
  AssuranceSubjectBindingError,
  labSubjectBinding,
  runAssuranceMigration,
  verifyAssuranceStore,
} from "../../../migration/assurance";

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function finding(id = "tb-rev-find"): CryptographicFinding {
  return {
    id,
    title: "TB-REV synthetic",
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

function match(assetId: string, observationKind: InventoryMatch["observationKind"] = "PARSED_FROM_TELEMETRY"): InventoryMatch {
  return {
    matchId: "m",
    findingId: "tb-rev-find",
    assetId,
    observationIds: ["o"],
    matchingRule: "certificatePublicKeyAlgorithm:rsa",
    rationale: "RSA",
    relationshipStrength: "DIRECTLY_AFFECTS",
    observationKind,
    confidence: { level: "high", rationale: ["t"] },
    unresolvedQuestions: [],
  };
}

function asset(file: string, hash: string, assetId = "asset-tb"): CryptographicAsset {
  return {
    assetId,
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
    observationIds: ["o"],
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
}

describe("TB-REV-01 forged integrity closure", () => {
  it("forged INTACT row cannot authorize CONFIRMED after mutation", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-01-"));
    const file = path.join(dir, "ssl.log");
    const body = "intact\n";
    writeFileSync(file, body);
    const hash = sha256(body);
    writeFileSync(file, "forged-disk-content\n");
    const a = asset(file, hash);
    const exposures = assessExposures([finding()], [match(a.assetId)], {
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
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");
    expect(exposures[0]!.evidenceTrust?.trusted).toBe(false);
    expect(exposures[0]!.evidenceTrust?.artifactChecks[0]?.status).not.toBe("INTACT");
    expect(exposures[0]!.evidenceTrust?.artifactChecks[0]?.authoritative).toBe(true);
  });

  it("serialized/imported INTACT object shape cannot authorize when digest stale", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-01s-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    writeFileSync(file, "changed\n");
    const imported = JSON.parse(
      JSON.stringify({
        sourcePath: file,
        expectedSha256: hash,
        status: "INTACT",
        currentSha256: hash,
        checkedAt: "t",
        detail: "imported",
      }),
    );
    const exposures = assessExposures([finding()], [match("asset-tb")], {
      assets: [asset(file, hash)],
      artifactIntegrity: [imported],
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");
  });

  it("missing verification / no digest path fails closed", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-01m-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const a = asset(file, sha256("intact\n"));
    a.evidence[0]!.contentFingerprint = undefined as unknown as string;
    delete a.metadata!.sourceArtifactHash;
    const exposures = assessExposures([finding()], [match(a.assetId)], {
      assets: [a],
      artifactIntegrity: [
        {
          sourcePath: file,
          expectedSha256: sha256("intact\n"),
          status: "INTACT",
          checkedAt: "t",
          detail: "forged-without-inventory-digest",
        },
      ],
    });
    // Caller hint may supply expected when inventory lacks digest — but re-hash still runs.
    // If hint expected matches intact file, CONFIRMED is OK (authoritative). Mutate to prove gate.
    writeFileSync(file, "mut\n");
    const blocked = assessExposures([finding()], [match(a.assetId)], {
      assets: [a],
      artifactIntegrity: [
        {
          sourcePath: file,
          expectedSha256: sha256("intact\n"),
          status: "INTACT",
          checkedAt: "t",
          detail: "forged",
        },
      ],
    });
    expect(blocked[0]!.state).toBe("UNKNOWN");
  });

  it("unrelated-path INTACT cannot authorize diverged asset path", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-01u-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    writeFileSync(file, "diverged\n");
    const exposures = assessExposures([finding()], [match("asset-tb")], {
      assets: [asset(file, hash)],
      artifactIntegrity: [
        {
          sourcePath: "/tmp/unrelated.log",
          expectedSha256: hash,
          status: "INTACT",
          checkedAt: "t",
          detail: "wrong path",
        },
      ],
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");
  });

  it("intact authoritative re-hash allows CONFIRMED without caller rows", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-01ok-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    const custody = mintInventoryCustodyReceiptForArtifact(file);
    const exposures = assessExposures([finding()], [match("asset-tb")], {
      assets: [asset(file, hash)],
      inventoryCustodyReceipts: [custody],
    });
    expect(exposures[0]!.state).toBe("CONFIRMED_AFFECTED");
    expect(exposures[0]!.evidenceTrust?.trusted).toBe(true);
    expect(exposures[0]!.evidenceTrust?.artifactChecks[0]?.authoritative).toBe(true);
  });
});

describe("TB-REV-02 provenance stripping closure", () => {
  it("stripping passive markers still requires integrity", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-02-"));
    const file = path.join(dir, "ssl.log");
    const body = "intact\n";
    writeFileSync(file, body);
    const hash = sha256(body);
    const stripped: CryptographicAsset = {
      ...asset(file, hash),
      discoverySources: ["unknown"],
      evidence: [
        {
          collectorId: "not-passive",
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
    };
    const custody = mintInventoryCustodyReceiptForArtifact(file);
    const exposures = assessExposures([finding()], [match(stripped.assetId)], {
      assets: [stripped],
      inventoryCustodyReceipts: [custody],
    });
    expect(exposures[0]!.evidenceTrust?.required).toBe(true);
    expect(exposures[0]!.state).toBe("CONFIRMED_AFFECTED");

    writeFileSync(file, "mutated\n");
    const blocked = assessExposures([finding()], [match(stripped.assetId)], {
      assets: [stripped],
      inventoryCustodyReceipts: [custody],
    });
    expect(blocked[0]!.state).toBe("UNKNOWN");
  });

  it("match PARSED_FROM_TELEMETRY forces gate even if asset observationKind cleared", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-02b-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    const cleared: CryptographicAsset = {
      ...asset(file, hash),
      discoverySources: [],
      observationKind: "UNKNOWN",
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
    };
    writeFileSync(file, "mutated\n");
    const exposures = assessExposures([finding()], [match(cleared.assetId)], {
      assets: [cleared],
    });
    expect(exposures[0]!.evidenceTrust?.required).toBe(true);
    expect(exposures[0]!.state).toBe("UNKNOWN");
  });

  it("replacing passive marker with active/direct labels cannot skip integrity for telemetry match", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-02c-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    writeFileSync(file, "mut\n");
    const forgedActive: CryptographicAsset = {
      ...asset(file, hash),
      discoverySources: ["active-scan"],
      observationKind: "DIRECTLY_OBSERVED",
      evidence: [
        {
          collectorId: "active-scanner",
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
    };
    const exposures = assessExposures([finding()], [match(forgedActive.assetId)], {
      assets: [forgedActive],
    });
    expect(exposures[0]!.evidenceTrust?.required).toBe(true);
    expect(exposures[0]!.state).toBe("UNKNOWN");
  });

  it("serialization round-trip preserves integrity requirement via match class", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-02ser-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    const original = asset(file, hash);
    const roundTrip = JSON.parse(JSON.stringify(original)) as CryptographicAsset;
    // Strip markers after deserialize (attacker)
    roundTrip.discoverySources = [];
    roundTrip.observationKind = "UNKNOWN";
    for (const ev of roundTrip.evidence) {
      ev.collectorId = "stripped";
      ev.observationKind = "UNKNOWN";
    }
    writeFileSync(file, "mut\n");
    const m = JSON.parse(JSON.stringify(match(roundTrip.assetId))) as InventoryMatch;
    const exposures = assessExposures([finding()], [m], { assets: [roundTrip] });
    expect(exposures[0]!.evidenceTrust?.required).toBe(true);
    expect(exposures[0]!.state).toBe("UNKNOWN");
  });

  it("TB-REV-02-R2: UNKNOWN classification with path+digest binding still requires integrity", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-02miss-"));
    const file = path.join(dir, "cfg.json");
    writeFileSync(file, "{}\n");
    const hash = sha256("{}\n");
    const unknownAsset: CryptographicAsset = {
      ...asset(file, hash),
      discoverySources: [],
      observationKind: "UNKNOWN",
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
          confidence: 0.5,
          notes: [],
        },
      ],
    };
    const custody = mintInventoryCustodyReceiptForArtifact(file);
    const exposures = assessExposures(
      [finding()],
      [match(unknownAsset.assetId, "UNKNOWN")],
      { assets: [unknownAsset], inventoryCustodyReceipts: [custody] },
    );
    // Authoritative artifact binding (path+digest) requires re-hash regardless of classification.
    // UNKNOWN softens scientific state (not CONFIRMED) but must not waive integrity.
    expect(exposures[0]!.evidenceTrust?.required).toBe(true);
    expect(exposures[0]!.evidenceTrust?.trusted).toBe(true);
    expect(exposures[0]!.state).not.toBe("CONFIRMED_AFFECTED");

    writeFileSync(file, "mut\n");
    const blocked = assessExposures(
      [finding()],
      [match(unknownAsset.assetId, "UNKNOWN")],
      { assets: [unknownAsset], inventoryCustodyReceipts: [custody] },
    );
    expect(blocked[0]!.evidenceTrust?.required).toBe(true);
    expect(blocked[0]!.evidenceTrust?.trusted).toBe(false);
    expect(blocked[0]!.state).not.toBe("CONFIRMED_AFFECTED");
  });
});

describe("TB-REV-03 mandatory subject binding closure", () => {
  it("requireSubjectBinding:false is rejected and cannot skip expectedAssetId", () => {
    const binding = labSubjectBinding("tb-rev-03");
    const run = runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "tb-rev-03-")),
      operationId: "op-tb-rev-03",
      plaintext: "x",
      subjectBinding: binding,
    });
    const optedOut = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-tb-rev-03",
      expectedAssetId: "substituted",
      requireSubjectBinding: false,
    });
    expect(optedOut.ok).toBe(false);
    expect(optedOut.outcome).toBe("input_rejected");
    expect(optedOut.detail).toMatch(/requireSubjectBinding:false/);
  });

  it("asset substitution rejected under default verify", () => {
    const binding = labSubjectBinding("tb-rev-03b");
    const run = runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "tb-rev-03b-")),
      operationId: "op-tb-rev-03b",
      plaintext: "x",
      subjectBinding: binding,
    });
    const bad = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-tb-rev-03b",
      expectedAssetId: "other-asset",
    });
    expect(bad.ok).toBe(false);
  });

  it("assessment substitution rejected", () => {
    const binding = labSubjectBinding("tb-rev-03c");
    const run = runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "tb-rev-03c-")),
      operationId: "op-tb-rev-03c",
      plaintext: "x",
      subjectBinding: binding,
    });
    const bad = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-tb-rev-03c",
      expectedAssessmentId: "assessment-forged",
    });
    expect(bad.ok).toBe(false);
  });

  it("resume with substituted subjectBinding is rejected", () => {
    const binding = labSubjectBinding("tb-rev-03r");
    const crashed = runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "tb-rev-03r-")),
      operationId: "op-tb-rev-crash",
      plaintext: "crash",
      subjectBinding: binding,
      crashAfterStage: "migrate-hybrid",
    });
    expect(crashed.status).toBe("crashed");
    expect(() =>
      runAssuranceMigration({
        resume: true,
        storePath: crashed.storePath,
        subjectBinding: { ...binding, assetId: "mutated-on-resume" },
      }),
    ).toThrow(AssuranceSubjectBindingError);
  });
});

describe("TB-REV cross-track adversarial composition", () => {
  it("forged INTACT + stripped markers + requireSubjectBinding:false all fail closed", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "tb-rev-x-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    writeFileSync(file, "attack\n");
    const stripped = {
      ...asset(file, hash, "svc-a"),
      discoverySources: ["active"],
      observationKind: "DIRECTLY_OBSERVED" as const,
      evidence: [
        {
          collectorId: "forged",
          collectorVersion: "0.1.0",
          runId: "r",
          observedAt: "t",
          scopeId: "s",
          method: "active",
          observationKind: "DIRECTLY_OBSERVED" as const,
          sourceReference: file,
          contentFingerprint: hash,
          confidence: 0.9,
          notes: [],
        },
      ],
    };
    const exposures = assessExposures([finding()], [match("svc-a")], {
      assets: [stripped],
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
    });
    expect(exposures[0]!.state).toBe("UNKNOWN");

    const binding = labSubjectBinding("svc-a");
    const run = runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "tb-rev-x-op-")),
      operationId: "op-x",
      plaintext: "x",
      subjectBinding: binding,
    });
    const verifyAttack = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-x",
      expectedAssetId: "svc-b",
      requireSubjectBinding: false,
    });
    expect(verifyAttack.ok).toBe(false);

    // Legitimate: restore intact bytes → CONFIRMED; correct binding verifies
    writeFileSync(file, "intact\n");
    const okCustody = mintInventoryCustodyReceiptForArtifact(file);
    const okExp = assessExposures([finding()], [match("svc-a")], {
      assets: [asset(file, hash, "svc-a")],
      inventoryCustodyReceipts: [okCustody],
    });
    expect(okExp[0]!.state).toBe("CONFIRMED_AFFECTED");
    const okVerify = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-x",
      expectedAssetId: binding.assetId,
      expectedAssessmentId: binding.assessmentId,
    });
    expect(okVerify.ok).toBe(true);

    // Receipt/evidence cannot verify a different service asset
    const reuse = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-x",
      expectedAssetId: "different-service",
    });
    expect(reuse.ok).toBe(false);

    // Round-trip inventory JSON cannot drop integrity requirement for telemetry match
    const serPath = path.join(dir, "inv.json");
    writeFileSync(serPath, JSON.stringify(asset(file, hash, "svc-a")));
    const loaded = JSON.parse(readFileSync(serPath, "utf8")) as CryptographicAsset;
    loaded.discoverySources = [];
    writeFileSync(file, "tamper\n");
    const afterSer = assessExposures([finding()], [match("svc-a")], { assets: [loaded] });
    expect(afterSer[0]!.state).toBe("UNKNOWN");
  });
});

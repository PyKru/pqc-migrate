/**
 * INV-CUST — inventory custody receipts for path+digest bindings.
 * Separate track from closed TB-REV-02-R2.
 */
import { describe, expect, it, beforeEach } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash, randomBytes } from "node:crypto";
import { assessExposures, type CryptographicFinding, type InventoryMatch } from "../../../intelligence";
import type { CryptographicAsset } from "../../../discovery/types";
import {
  mintInventoryCustodyReceiptForArtifact,
  verifyInventoryCustodyReceipt,
  setInventoryCustodyKeyForTests,
  resetInventoryCustodyKeyForTests,
} from "../../../discovery/inventory-custody";

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function finding(): CryptographicFinding {
  return {
    id: "inv-cust-find",
    title: "INV-CUST",
    summary: "s",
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
    securityImpact: "s",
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

function match(assetId: string): InventoryMatch {
  return {
    matchId: "m",
    findingId: "inv-cust-find",
    assetId,
    observationIds: ["o"],
    matchingRule: "certificatePublicKeyAlgorithm:rsa",
    rationale: "RSA",
    relationshipStrength: "DIRECTLY_AFFECTS",
    observationKind: "PARSED_FROM_TELEMETRY",
    confidence: { level: "high", rationale: ["t"] },
    unresolvedQuestions: [],
  };
}

function asset(file: string, hash: string): CryptographicAsset {
  return {
    assetId: "asset-inv",
    assetType: "tls-endpoint",
    certificatePublicKeyAlgorithm: "rsaEncryption",
    algorithm: "RSA",
    roles: ["tls"],
    discoverySources: ["passive-network:zeek-ssl"],
    firstObservedAt: "t",
    lastObservedAt: "t",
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

describe("INV-CUST inventory custody", () => {
  beforeEach(() => {
    resetInventoryCustodyKeyForTests();
    setInventoryCustodyKeyForTests(randomBytes(32).toString("base64"));
  });

  it("DIGFORGE: forged digest+bytes without receipt cannot CONFIRMED", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "inv-cust-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "attacker\n");
    const forged = sha256("attacker\n");
    const out = assessExposures([finding()], [match("asset-inv")], {
      assets: [asset(file, forged)],
    });
    expect(out[0]!.state).toBe("UNKNOWN");
    expect(out[0]!.evidenceTrust?.trusted).toBe(false);
  });

  it("REPOINT-DIG: path+digest substitute without receipt cannot CONFIRMED", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "inv-cust-rp-"));
    const file = path.join(dir, "a.log");
    const other = path.join(dir, "b.log");
    writeFileSync(file, "a\n");
    writeFileSync(other, "b\n");
    const a = asset(file, sha256("a\n"));
    a.evidence[0]!.sourceReference = other;
    a.evidence[0]!.contentFingerprint = sha256("b\n");
    a.metadata!.sourceArtifactHash = sha256("b\n");
    const out = assessExposures([finding()], [match(a.assetId)], { assets: [a] });
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("valid mint + intact bytes → CONFIRMED", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "inv-cust-ok-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    const receipt = mintInventoryCustodyReceiptForArtifact(file);
    expect(
      verifyInventoryCustodyReceipt(receipt, {
        sourcePath: file,
        contentSha256: hash,
      }).ok,
    ).toBe(true);
    const out = assessExposures([finding()], [match("asset-inv")], {
      assets: [asset(file, hash)],
      inventoryCustodyReceipts: [receipt],
    });
    expect(out[0]!.state).toBe("CONFIRMED_AFFECTED");
  });

  it("mutated MAC on receipt fails closed", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "inv-cust-mac-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    const receipt = mintInventoryCustodyReceiptForArtifact(file);
    receipt.mac = "00".repeat(32);
    const out = assessExposures([finding()], [match("asset-inv")], {
      assets: [asset(file, hash)],
      inventoryCustodyReceipts: [receipt],
    });
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("receipt for wrong digest cannot authorize inventory binding", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "inv-cust-wrong-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    const receipt = mintInventoryCustodyReceiptForArtifact(file);
    const out = assessExposures([finding()], [match("asset-inv")], {
      assets: [asset(file, "ff".repeat(32))],
      inventoryCustodyReceipts: [receipt],
    });
    expect(out[0]!.state).toBe("UNKNOWN");
  });

  it("JSON-imported forged receipt without valid MAC fails", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "inv-cust-json-"));
    const file = path.join(dir, "ssl.log");
    writeFileSync(file, "intact\n");
    const hash = sha256("intact\n");
    const forged = JSON.parse(
      JSON.stringify({
        kind: "pqc-migrate-inventory-custody-receipt",
        v: 1,
        sourcePath: file,
        contentSha256: hash,
        byteLength: 7,
        mintedAt: "t",
        mac: "ab".repeat(32),
      }),
    );
    const out = assessExposures([finding()], [match("asset-inv")], {
      assets: [asset(file, hash)],
      inventoryCustodyReceipts: [forged],
    });
    expect(out[0]!.state).toBe("UNKNOWN");
  });
});

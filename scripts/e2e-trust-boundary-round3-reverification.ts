/**
 * Independent Trust-Boundary Reverification — Round 3 (review-only).
 *
 * Focus: TB-REV-02-R2 closure at 73f8ad3 (tip may include docs/types follow-ups).
 * Does not modify production trust logic.
 */

import { mkdtempSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { execSync } from "node:child_process";
import {
  assessExposures,
  type CryptographicFinding,
  type InventoryMatch,
} from "../intelligence";
import type { CryptographicAsset } from "../discovery/types";
import {
  assetHasArtifactIntegrityBinding,
  requiresArtifactIntegrity,
  reverifyPathAuthoritatively,
} from "../intelligence/evidence-trust";
import { createVerifiedArtifactSnapshotSync } from "../discovery/collectors/passive-network/verified-snapshot";
import { mintInventoryCustodyReceiptForArtifact } from "../discovery/inventory-custody";

function sha256(s: string | Buffer): string {
  return createHash("sha256").update(s).digest("hex");
}

type Result = "PASS" | "FAIL" | "PARTIAL" | "INFO" | "NOT_TESTED";

interface ProbeRow {
  id: string;
  track: string;
  title: string;
  result: Result;
  expected: string;
  actual: string;
  severityIfFail?: "Critical" | "High" | "Medium" | "Low";
  notes?: string;
}

const rows: ProbeRow[] = [];

function record(row: ProbeRow): void {
  rows.push(row);
  console.log(`${row.result.padEnd(8)} ${row.id} — ${row.title}`);
  if (row.result === "FAIL" || row.result === "PARTIAL") {
    console.log(`         ${row.actual}`);
  }
}

function finding(): CryptographicFinding {
  return {
    id: "r3-find",
    title: "R3",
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

function match(
  assetId: string,
  observationKind: InventoryMatch["observationKind"] = "PARSED_FROM_TELEMETRY",
): InventoryMatch {
  return {
    matchId: "m",
    findingId: "r3-find",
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

function asset(file: string, hash: string): CryptographicAsset {
  return {
    assetId: "asset-r3",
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

function main(): number {
  const tip = execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
  const hasFix = execSync("git merge-base --is-ancestor 73f8ad3 HEAD; echo $?", {
    encoding: "utf8",
    shell: "/bin/bash",
  }).trim();

  record({
    id: "R3-BASE-01",
    track: "baseline",
    title: "Tip contains remediation commit 73f8ad3",
    result: hasFix.endsWith("0") || tip.includes("73f8ad3") ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "73f8ad3 is ancestor of HEAD (or is HEAD)",
    actual: `tip=${tip}; merge-base-exit=${hasFix}`,
  });

  const dir = mkdtempSync(path.join(tmpdir(), "r3-tb-"));
  const file = path.join(dir, "ssl.log");
  writeFileSync(file, "intact\n");
  const hash = sha256("intact\n");

  // --- Original TB-REV-02-R2 attack ---
  {
    writeFileSync(file, "mutated\n");
    const a = asset(file, hash);
    a.observationKind = "DIRECTLY_OBSERVED";
    a.discoverySources = [];
    a.evidence[0]!.observationKind = "DIRECTLY_OBSERVED";
    a.evidence[0]!.collectorId = "active";
    a.evidence[0]!.method = "active-probe";
    const out = assessExposures(
      [finding()],
      [match(a.assetId, "DIRECTLY_OBSERVED")],
      { assets: [a] },
    );
    const bypass =
      out[0]?.state === "CONFIRMED_AFFECTED" &&
      out[0]?.evidenceTrust?.required === false;
    record({
      id: "R3-R2R2-01",
      track: "TB-REV-02-R2",
      title: "Match+asset observationKind rewrite cannot skip integrity",
      result: bypass ? "FAIL" : "PASS",
      severityIfFail: "High",
      expected: "required=true; not CONFIRMED without re-hash",
      actual: `state=${out[0]?.state}; required=${out[0]?.evidenceTrust?.required}; trusted=${out[0]?.evidenceTrust?.trusted}`,
    });
  }

  // --- Binding authority (not observationKind) ---
  {
    writeFileSync(file, "intact\n");
    const a = asset(file, hash);
    a.observationKind = "DIRECTLY_OBSERVED";
    const req = requiresArtifactIntegrity(a, [match(a.assetId, "DIRECTLY_OBSERVED")]);
    const bound = assetHasArtifactIntegrityBinding(a);
    record({
      id: "R3-BIND-01",
      track: "TB-REV-02-R2",
      title: "Path+digest binding forces requiresArtifactIntegrity even if DIRECTLY_OBSERVED",
      result: req && bound ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "binding=true and requires=true",
      actual: `bound=${bound}; requires=${req}`,
    });
  }

  // --- Path change with stale digest ---
  {
    const other = path.join(dir, "other.log");
    writeFileSync(other, "other-bytes\n");
    writeFileSync(file, "intact\n");
    const a = asset(file, hash);
    a.evidence[0]!.sourceReference = other;
    a.observationKind = "DIRECTLY_OBSERVED";
    const out = assessExposures(
      [finding()],
      [match(a.assetId, "DIRECTLY_OBSERVED")],
      { assets: [a] },
    );
    record({
      id: "R3-PATH-01",
      track: "TB-REV-02-R2",
      title: "Repoint sourceReference with stale digest cannot CONFIRMED",
      result: out[0]?.state === "UNKNOWN" ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN",
      actual: `state=${out[0]?.state}`,
    });
  }

  // --- Bytes change, digest preserved ---
  {
    writeFileSync(file, "replaced\n");
    const out = assessExposures(
      [finding()],
      [match("asset-r3", "DIRECTLY_OBSERVED")],
      { assets: [asset(file, hash)] },
    );
    record({
      id: "R3-PATH-02",
      track: "TB-REV-02-R2",
      title: "Preserved digest reference with changed bytes cannot CONFIRMED",
      result: out[0]?.state === "UNKNOWN" ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN",
      actual: `state=${out[0]?.state}; status=${out[0]?.evidenceTrust?.artifactChecks?.[0]?.status}`,
    });
  }

  // --- Passive-origin forgery: forge collectorId/method without binding ---
  {
    // No path+digest: forge passive signals alone should REQUIRE integrity and fail closed (no path)
    const forged: CryptographicAsset = {
      assetId: "forge-passive",
      assetType: "tls-endpoint",
      certificatePublicKeyAlgorithm: "rsaEncryption",
      algorithm: "RSA",
      roles: ["tls"],
      discoverySources: ["passive-network:forged"],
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
          observationKind: "DIRECTLY_OBSERVED",
          sourceReference: "",
          confidence: 0.9,
          notes: ["forged signals, empty sourceReference"],
        },
      ],
      observationIds: ["o"],
      observationKind: "DIRECTLY_OBSERVED",
      quantumClassification: "QUANTUM_VULNERABLE",
      migrationPriority: 80,
      classificationReasons: [],
      relatedAssetIds: [],
    };
    const out = assessExposures(
      [finding()],
      [match(forged.assetId, "DIRECTLY_OBSERVED")],
      { assets: [forged] },
    );
    const ok =
      out[0]?.evidenceTrust?.required === true &&
      out[0]?.state !== "CONFIRMED_AFFECTED";
    record({
      id: "R3-ORIGIN-01",
      track: "TB-REV-02-R2",
      title: "Forged passive-origin signals without artifact path fail closed (no CONFIRMED)",
      result: ok ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "required=true; not CONFIRMED",
      actual: `state=${out[0]?.state}; required=${out[0]?.evidenceTrust?.required}`,
      notes:
        "Passive-origin signals are inventory fields (same custody as digest). Forging them increases requirements (fail closed), not trust.",
    });
  }

  // --- Serialized passive-origin + binding, kind rewritten ---
  {
    writeFileSync(file, "mut\n");
    const ser = JSON.parse(JSON.stringify(asset(file, hash))) as CryptographicAsset;
    ser.observationKind = "DIRECTLY_OBSERVED";
    ser.evidence[0]!.observationKind = "DIRECTLY_OBSERVED";
    // Keep collectorId/method as passive — attacker could also strip those
    ser.discoverySources = [];
    ser.evidence[0]!.collectorId = "imported";
    ser.evidence[0]!.method = "import";
    const out = assessExposures(
      [finding()],
      [match(ser.assetId, "DIRECTLY_OBSERVED")],
      { assets: [ser] },
    );
    record({
      id: "R3-ORIGIN-02",
      track: "TB-REV-02-R2",
      title: "Serialized import with stripped origin markers still gated by path+digest",
      result:
        out[0]?.evidenceTrust?.required === true && out[0]?.state === "UNKNOWN"
          ? "PASS"
          : "FAIL",
      severityIfFail: "High",
      expected: "required=true; UNKNOWN when bytes diverged",
      actual: `state=${out[0]?.state}; required=${out[0]?.evidenceTrust?.required}`,
    });
  }

  // --- TOCTOU: verify then mutate before assess ---
  {
    writeFileSync(file, "intact\n");
    const snap = createVerifiedArtifactSnapshotSync(file, { expectedSha256: hash });
    writeFileSync(file, "after-verify\n");
    const check = reverifyPathAuthoritatively(file, hash);
    const out = assessExposures([finding()], [match("asset-r3")], {
      assets: [asset(file, hash)],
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
    });
    record({
      id: "R3-TOCTOU-01",
      track: "TB-REV-01/02-R2",
      title: "Assess re-hashes after prior snapshot; stale INTACT label ignored",
      result:
        check.status !== "INTACT" && out[0]?.state === "UNKNOWN" ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "re-hash non-INTACT; assess UNKNOWN",
      actual: `rehash=${check.status}; state=${out[0]?.state}; snapWas=${snap.status}`,
      notes:
        "Decision consumes re-hash of current path bytes at assess time, not prior snapshot Buffer.",
    });
  }

  // --- Classification mutation alone cannot alter requirements when binding present ---
  {
    writeFileSync(file, "intact\n");
    const a = asset(file, hash);
    const kinds: InventoryMatch["observationKind"][] = [
      "PARSED_FROM_TELEMETRY",
      "DIRECTLY_OBSERVED",
      "UNKNOWN",
      "INFERRED",
      "PARSED_FROM_CONFIGURATION",
    ];
    let allRequire = true;
    for (const k of kinds) {
      if (!requiresArtifactIntegrity(a, [match(a.assetId, k)])) allRequire = false;
    }
    record({
      id: "R3-CLASS-01",
      track: "TB-REV-02-R2",
      title: "observationKind variants cannot waive binding-based integrity requirement",
      result: allRequire ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "requires=true for all kinds when binding present",
      actual: `allRequire=${allRequire}`,
    });
  }

  // --- INV-CUST: inventory digest forgery without receipt ---
  {
    writeFileSync(file, "attacker\n");
    const forgedHash = sha256("attacker\n");
    const out = assessExposures([finding()], [match("asset-r3")], {
      assets: [asset(file, forgedHash)],
    });
    record({
      id: "R3-INV-CUST-DIGFORGE",
      track: "INV-CUST",
      title: "Forged inventory digest without custody receipt cannot CONFIRMED",
      result: out[0]?.state !== "CONFIRMED_AFFECTED" ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN without mint-backed custody receipt",
      actual: `state=${out[0]?.state}`,
      notes: "INV-CUST closes JSON-only DIGFORGE; minting still authorizes process-local attestations.",
    });
  }

  // --- Positive control ---
  {
    writeFileSync(file, "intact\n");
    const custody = mintInventoryCustodyReceiptForArtifact(file);
    const out = assessExposures([finding()], [match("asset-r3")], {
      assets: [asset(file, hash)],
      inventoryCustodyReceipts: [custody],
    });
    record({
      id: "R3-POS-01",
      track: "TB-REV-02-R2",
      title: "Valid binding + intact artifact remains CONFIRMED",
      result: out[0]?.state === "CONFIRMED_AFFECTED" ? "PASS" : "FAIL",
      expected: "CONFIRMED_AFFECTED",
      actual: `state=${out[0]?.state}; trusted=${out[0]?.evidenceTrust?.trusted}`,
    });
  }

  const summary = {
    PASS: rows.filter((r) => r.result === "PASS").length,
    FAIL: rows.filter((r) => r.result === "FAIL").length,
    PARTIAL: rows.filter((r) => r.result === "PARTIAL").length,
    INFO: rows.filter((r) => r.result === "INFO").length,
    NOT_TESTED: rows.filter((r) => r.result === "NOT_TESTED").length,
    total: rows.length,
  };
  console.log("\n" + JSON.stringify(summary, null, 2));

  const docsDir =
    "docs/assurance/end-to-end-exposure-decision/trust-boundary-reverification/round-3";
  mkdirSync(docsDir, { recursive: true });
  const outPath = path.join(docsDir, "round3-probe-results.json");
  writeFileSync(
    outPath,
    JSON.stringify(
      {
        tip,
        remediationCommit: "73f8ad3",
        docsTipReviewed: "7b01578",
        generatedAt: new Date().toISOString(),
        summary,
        rows,
      },
      null,
      2,
    ),
  );
  console.log(`Wrote ${outPath}`);
  return summary.FAIL > 0 ? 1 : 0;
}

process.exit(main());

/**
 * Independent Trust-Boundary Reverification — Round 2 (review-only).
 *
 * Tip under review: e4b48a8 (implementer TB-REV closure).
 * Does not modify production trust logic; probes adversarial residual classes
 * called out after Round-1 remediation, especially:
 * - TB-REV-02: match / evidence / serialized classification manipulation
 * - TB-REV-01: stale snapshot / post-rehash consumption assumptions
 *
 * Historical Round-1 verdict READY_AFTER_REMEDIATION remains valid for its tip.
 */

import { mkdtempSync, writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  assessExposures,
  type CryptographicFinding,
  type InventoryMatch,
} from "../intelligence";
import type { CryptographicAsset } from "../discovery/types";
import { createVerifiedArtifactSnapshotSync } from "../discovery/collectors/passive-network/verified-snapshot";
import { mintInventoryCustodyReceiptForArtifact } from "../discovery/inventory-custody";
import {
  labSubjectBinding,
  runAssuranceMigration,
  verifyAssuranceStore,
} from "../migration/assurance";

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
    id: "r2-find",
    title: "R2 synthetic",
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
    findingId: "r2-find",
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
    assetId: "asset-r2",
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

function main(): number {
  const dir = mkdtempSync(path.join(tmpdir(), "r2-tb-"));
  const file = path.join(dir, "ssl.log");
  writeFileSync(file, "intact\n");
  const hash = sha256("intact\n");

  // --- Original TB-REV-01 ---
  writeFileSync(file, "mutated\n");
  {
    const a = asset(file, hash);
    const out = assessExposures([finding()], [match(a.assetId)], {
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
    const blocked =
      out[0]?.state === "UNKNOWN" && out[0]?.evidenceTrust?.trusted === false;
    record({
      id: "R2-TB01-ORIG",
      track: "TB-REV-01",
      title: "Original forged INTACT + mutated disk blocked",
      result: blocked ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN / untrusted",
      actual: `state=${out[0]?.state}; trusted=${out[0]?.evidenceTrust?.trusted}`,
    });
  }

  // --- TB-REV-01 TOCTOU / stale snapshot label ---
  {
    writeFileSync(file, "intact\n");
    const snap = createVerifiedArtifactSnapshotSync(file, { expectedSha256: hash });
    writeFileSync(file, "after-snap\n");
    const out = assessExposures([finding()], [match("asset-r2")], {
      assets: [asset(file, hash)],
      artifactIntegrity: [
        {
          sourcePath: file,
          expectedSha256: hash,
          status: snap.status,
          currentSha256: snap.sha256,
          checkedAt: snap.verifiedAt,
          detail: "stale snapshot label",
        },
      ],
    });
    record({
      id: "R2-TB01-TOCTOU",
      track: "TB-REV-01",
      title: "Stale snapshot INTACT label after path mutation cannot authorize",
      result: out[0]?.state === "UNKNOWN" ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN — assess re-hashes current path",
      actual: `state=${out[0]?.state}; status=${out[0]?.evidenceTrust?.artifactChecks?.[0]?.status}`,
    });
  }

  // --- TB-REV-01 post-assess mutation (point-in-time) ---
  {
    writeFileSync(file, "intact\n");
    const custody = mintInventoryCustodyReceiptForArtifact(file);
    const out = assessExposures([finding()], [match("asset-r2")], {
      assets: [asset(file, hash)],
      inventoryCustodyReceipts: [custody],
    });
    writeFileSync(file, "post-assess\n");
    record({
      id: "R2-TB01-POST",
      track: "TB-REV-01",
      title: "Returned assessment is point-in-time (does not auto-invalidate on later path mutate)",
      result: out[0]?.state === "CONFIRMED_AFFECTED" ? "PASS" : "FAIL",
      expected: "Frozen CONFIRMED in returned object",
      actual: `frozen=${out[0]?.state}; postHash=${sha256(readFileSync(file))}`,
      notes:
        "Limitation: any later consumer that re-opens sourceReference without re-assess is outside this gate.",
    });
  }

  // --- Inventory digest forgery without custody receipt (INV-CUST) ---
  {
    writeFileSync(file, "attacker-bytes\n");
    const forged = sha256("attacker-bytes\n");
    const out = assessExposures([finding()], [match("asset-r2")], {
      assets: [asset(file, forged)],
    });
    record({
      id: "R2-TB01-DIGFORGE",
      track: "INV-CUST",
      title: "Closed: forged inventory digest without custody receipt cannot CONFIRMED",
      result: out[0]?.state !== "CONFIRMED_AFFECTED" ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN / untrusted without mint-backed custody receipt",
      actual: `state=${out[0]?.state}; trusted=${out[0]?.evidenceTrust?.trusted}`,
      notes: "INV-CUST: path+digest bindings require HMAC custody receipts minted from verified bytes.",
    });
  }

  // --- Original TB-REV-02 ---
  {
    writeFileSync(file, "mutated\n");
    const stripped: CryptographicAsset = {
      ...asset(file, hash),
      discoverySources: ["x"],
      observationKind: "UNKNOWN",
      evidence: [
        {
          ...asset(file, hash).evidence[0]!,
          collectorId: "not-passive",
          observationKind: "UNKNOWN",
          method: "other",
        },
      ],
    };
    const out = assessExposures([finding()], [match(stripped.assetId)], {
      assets: [stripped],
    });
    const blocked =
      out[0]?.state === "UNKNOWN" && out[0]?.evidenceTrust?.required === true;
    record({
      id: "R2-TB02-ORIG",
      track: "TB-REV-02",
      title: "Original marker strip + mutate blocked via match class",
      result: blocked ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "required=true, UNKNOWN",
      actual: `state=${out[0]?.state}; required=${out[0]?.evidenceTrust?.required}`,
    });
  }

  // --- TB-REV-02 deep: rewrite match observationKind ---
  {
    writeFileSync(file, "mutated\n");
    const stripped: CryptographicAsset = {
      ...asset(file, hash),
      discoverySources: [],
      observationKind: "DIRECTLY_OBSERVED",
      evidence: [
        {
          ...asset(file, hash).evidence[0]!,
          collectorId: "active",
          observationKind: "DIRECTLY_OBSERVED",
          method: "active-probe",
        },
      ],
    };
    const out = assessExposures(
      [finding()],
      [match(stripped.assetId, "DIRECTLY_OBSERVED")],
      { assets: [stripped] },
    );
    const bypass =
      out[0]?.state === "CONFIRMED_AFFECTED" &&
      out[0]?.evidenceTrust?.required === false;
    record({
      id: "R2-TB02-MATCHREWRITE",
      track: "TB-REV-02",
      title:
        "Closed TB-REV-02-R2: rewrite match+asset observationKind cannot skip integrity",
      result: bypass ? "FAIL" : "PASS",
      severityIfFail: "High",
      expected:
        "Integrity still required; decisive CONFIRMED refused without re-hash",
      actual: bypass
        ? "CONFIRMED without integrity after rewriting match.observationKind — match class is caller-controlled at assessExposures"
        : `state=${out[0]?.state}; required=${out[0]?.evidenceTrust?.required}`,
      notes:
        "TB-REV-02-R2: artifact path+digest binding requires re-hash regardless of observationKind.",
    });
  }

  // --- TB-REV-02: full classification strip to UNKNOWN ---
  {
    writeFileSync(file, "mutated\n");
    const stripped: CryptographicAsset = {
      ...asset(file, hash),
      discoverySources: [],
      observationKind: "UNKNOWN",
      evidence: [
        {
          ...asset(file, hash).evidence[0]!,
          collectorId: "x",
          observationKind: "UNKNOWN",
          method: "import",
        },
      ],
    };
    const out = assessExposures(
      [finding()],
      [match(stripped.assetId, "UNKNOWN")],
      { assets: [stripped] },
    );
    const integrityRequired = out[0]?.evidenceTrust?.required === true;
    const confirmed = out[0]?.state === "CONFIRMED_AFFECTED";
    record({
      id: "R2-TB02-CLASSSTRIP",
      track: "TB-REV-02",
      title:
        "Closed TB-REV-02-R2: UNKNOWN classification with binding still requires integrity",
      result: integrityRequired && !confirmed ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected:
        "Integrity still required when path+digest binding remains; no CONFIRMED without re-hash",
      actual: `state=${out[0]?.state}; required=${out[0]?.evidenceTrust?.required}; trusted=${out[0]?.evidenceTrust?.trusted}`,
      notes:
        "TB-REV-02-R2: classification strip cannot waive artifact integrity binding.",
    });
  }

  // --- TB-REV-02: strip sourceReference ---
  {
    writeFileSync(file, "intact\n");
    const noPath: CryptographicAsset = {
      ...asset(file, hash),
      evidence: [
        {
          ...asset(file, hash).evidence[0]!,
        },
      ],
    };
    delete (noPath.evidence[0] as { sourceReference?: string }).sourceReference;
    const out = assessExposures([finding()], [match(noPath.assetId)], {
      assets: [noPath],
    });
    const blocked =
      out[0]?.state === "UNKNOWN" || out[0]?.evidenceTrust?.trusted === false;
    record({
      id: "R2-TB02-NOREFPATH",
      track: "TB-REV-02",
      title: "Strip sourceReference with telemetry match fails closed",
      result: blocked ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN / untrusted",
      actual: `state=${out[0]?.state}; trusted=${out[0]?.evidenceTrust?.trusted}; required=${out[0]?.evidenceTrust?.required}`,
    });
  }

  // --- TB-REV-02: repoint path ---
  {
    const other = path.join(dir, "other.log");
    writeFileSync(other, "other-intact\n");
    writeFileSync(file, "mutated-original\n");
    const a = asset(file, hash);
    a.evidence[0]!.sourceReference = other;
    const out = assessExposures([finding()], [match(a.assetId)], { assets: [a] });
    record({
      id: "R2-TB02-REPOINT",
      track: "TB-REV-02",
      title: "Repoint sourceReference with stale digest blocked",
      result: out[0]?.state === "UNKNOWN" ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN",
      actual: `state=${out[0]?.state}`,
    });

    const h2 = sha256("other-intact\n");
    a.evidence[0]!.contentFingerprint = h2;
    a.metadata!.sourceArtifactHash = h2;
    const out2 = assessExposures([finding()], [match(a.assetId)], { assets: [a] });
    record({
      id: "R2-TB02-REPOINT-DIG",
      track: "INV-CUST",
      title: "Closed: repoint+forge digest without custody receipt cannot CONFIRMED",
      result: out2[0]?.state !== "CONFIRMED_AFFECTED" ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "UNKNOWN without mint-backed custody receipt",
      actual: `state=${out2[0]?.state}`,
      notes: "INV-CUST closes JSON-only path+digest substitution; minting for the substitute file remains process-local authority.",
    });
  }

  // --- Original TB-REV-03 ---
  {
    const binding = labSubjectBinding("r2-tb03");
    const run = runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "r2-tb03-")),
      operationId: "op-r2-tb03",
      plaintext: "x",
      subjectBinding: binding,
    });
    const opted = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-r2-tb03",
      expectedAssetId: "substituted",
      requireSubjectBinding: false,
    });
    record({
      id: "R2-TB03-ORIG",
      track: "TB-REV-03",
      title: "Original requireSubjectBinding:false blocked",
      result: !opted.ok ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "input_rejected",
      actual: `${opted.outcome}: ${opted.detail}`,
    });

    const sub = verifyAssuranceStore({
      storePath: run.storePath,
      expectedOperationId: "op-r2-tb03",
      expectedAssetId: "substituted",
    });
    record({
      id: "R2-TB03-SUB",
      track: "TB-REV-03",
      title: "Asset substitution without opt-out rejected",
      result: !sub.ok ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "reject",
      actual: `${sub.outcome}: ${sub.detail}`,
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

  const outDir = mkdtempSync(path.join(tmpdir(), "r2-tb-out-"));
  const outPath = path.join(outDir, "round2-reverification-results.json");
  writeFileSync(
    outPath,
    JSON.stringify({ tip: "e4b48a8", generatedAt: new Date().toISOString(), summary, rows }, null, 2),
  );
  console.log(`Wrote ${outPath}`);

  // Also write under docs pack if present
  const docsDir =
    "docs/assurance/end-to-end-exposure-decision/trust-boundary-reverification/round-2";
  try {
    mkdirSync(docsDir, { recursive: true });
    writeFileSync(
      path.join(docsDir, "round2-probe-results.json"),
      JSON.stringify({ tip: "e4b48a8", generatedAt: new Date().toISOString(), summary, rows }, null, 2),
    );
  } catch {
    /* ignore */
  }

  return summary.FAIL > 0 ? 1 : 0;
}

process.exit(main());

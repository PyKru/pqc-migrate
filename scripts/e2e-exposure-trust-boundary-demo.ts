#!/usr/bin/env npx tsx
/**
 * Synthetic demo: E2E-EXP-01/02/03 trust-boundary remediation.
 * All evidence is lab-generated — not an organizational assessment.
 */
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import {
  runDiscovery,
  createVerifiedArtifactSnapshot,
} from "../discovery";
import {
  assessExposures,
  matchFindingsToInventory,
  generateRecommendations,
  type CryptographicFinding,
} from "../intelligence";
import {
  authorizeFromRecommendation,
  runAssuranceMigration,
  verifyAssuranceStore,
} from "../migration/assurance";

const SHARED_FP =
  "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

const outDir = process.argv.includes("--out")
  ? process.argv[process.argv.indexOf("--out") + 1]!
  : mkdtempSync(path.join(tmpdir(), "e2e-trust-demo-"));
mkdirSync(outDir, { recursive: true });

const steps: Array<{ id: string; ok: boolean; detail: string }> = [];
function step(id: string, ok: boolean, detail: string) {
  steps.push({ id, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${id} — ${detail}`);
}

async function main() {
  const tel = path.join(outDir, "telemetry");
  mkdirSync(tel, { recursive: true });
  const lineA = JSON.stringify({
    uid: "D1",
    version: "TLSv13",
    cipher: "TLS_AES_128_GCM_SHA256",
    curve: "X25519",
    server_name: "svc-a.demo",
    established: true,
    server_key_alg: "rsaEncryption",
    cert_chain_fps: SHARED_FP,
    "id.resp_h": "10.8.0.1",
    "id.resp_p": 443,
    ts: "1717200000.1",
  });
  const lineB = JSON.stringify({
    uid: "D2",
    version: "TLSv13",
    cipher: "TLS_AES_128_GCM_SHA256",
    curve: "X25519MLKEM768",
    server_name: "svc-b.demo",
    established: true,
    server_key_alg: "rsaEncryption",
    cert_chain_fps: SHARED_FP,
    "id.resp_h": "10.8.0.2",
    "id.resp_p": 443,
    ts: "1717200001.1",
  });
  const file = path.join(tel, "ssl.log");
  const content = `${lineA}\n${lineB}\n`;
  writeFileSync(file, content);
  const expected = sha256(content);

  const intact = await createVerifiedArtifactSnapshot(file, {
    expectedSha256: expected,
    expectedByteLength: Buffer.byteLength(content),
  });
  step("intact-artifact", intact.status === "INTACT", intact.detail);

  const inv = await runDiscovery({
    filesystemRoots: [],
    passiveTelemetryRoots: [tel],
    includeCollectors: ["passive-network"],
  });
  const services = inv.assets.filter((a) => a.assetType === "tls-endpoint");
  step(
    "distinct-services-shared-cert",
    services.length === 2 && new Set(services.map((s) => s.assetId)).size === 2,
    `services=${services.length} ids=${[...new Set(services.map((s) => s.assetId))].join(",")}`,
  );

  const target = services.find((s) => (s.endpoint ?? "").includes("svc-a.demo"))!;
  const finding: CryptographicFinding = {
    id: "demo-find-rsa",
    title: "Demo RSA certificate PK deprecation (synthetic)",
    summary: "Synthetic lab finding.",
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
    securityImpact: "Synthetic HNDL note.",
    relationships: [
      {
        strength: "DIRECTLY_AFFECTS",
        targetKind: "primitive",
        targetId: "prim-rsa",
        rationale: "RSA cert PK",
        evidenceRefs: ["demo"],
        inventoryProperty: "certificatePublicKeyAlgorithm",
      },
    ],
    applicabilityConditions: [],
    status: "CLAIM_EXTRACTED",
    confidence: { level: "high", rationale: ["demo"] },
    knowledgeBaseVersion: "kb-2026.11.0",
    synthetic: true,
  };

  const auto = matchFindingsToInventory([finding], [target]);
  const matches = auto.length
    ? [
        {
          ...auto[0]!,
          confidence: {
            level: "high" as const,
            rationale: ["Synthetic strong match for trust-boundary demo."],
          },
          relationshipStrength: "DIRECTLY_AFFECTS" as const,
          observationKind: "PARSED_FROM_TELEMETRY",
        },
      ]
    : [];
  step("inventory-match", matches.length > 0, `autoMatches=${auto.length}`);
  const exposures = assessExposures([finding], matches, {
    assets: [target],
    artifactIntegrity: [
      {
        sourcePath: file,
        expectedSha256: expected,
        status: "INTACT",
        currentSha256: intact.sha256,
        currentByteLength: intact.byteLength,
        checkedAt: intact.verifiedAt,
        detail: intact.detail,
      },
    ],
  });
  const exp = exposures[0]!;
  step(
    "scoped-exposure",
    exp?.state === "CONFIRMED_AFFECTED" && exp.evidenceTrust?.trusted === true,
    `state=${exp?.state} assessment=${exp?.assessmentId}`,
  );

  const rec = generateRecommendations([finding], [exp], [target])[0]!;
  step(
    "traceable-recommendation",
    rec.exposureAssessmentId === exp.assessmentId && rec.assetId === target.assetId,
    `action=${rec.action} rec=${rec.id}`,
  );

  const binding = authorizeFromRecommendation({
    assessment: {
      assessmentId: exp.assessmentId,
      assetId: exp.assetId,
      findingId: exp.findingId,
    },
    recommendation: {
      id: rec.id,
      exposureAssessmentId: rec.exposureAssessmentId,
      assetId: rec.assetId,
      findingId: rec.findingId,
    },
    synthetic: true,
    boundAt: new Date().toISOString(),
  });

  const mig = runAssuranceMigration({
    root: path.join(outDir, "assurance"),
    operationId: "demo-op-svc-a",
    plaintext: "demo-trust-boundary-payload",
    subjectBinding: binding,
  });
  step("bound-migration", mig.status === "completed", `status=${mig.status}`);

  const ok = verifyAssuranceStore({
    storePath: mig.storePath,
    expectedOperationId: "demo-op-svc-a",
    expectedAssessmentId: exp.assessmentId,
    expectedAssetId: target.assetId,
    expectedFindingId: finding.id,
  });
  step("verify-intended", ok.outcome === "verification_true", ok.detail);

  const other = services.find((s) => s.assetId !== target.assetId)!;
  const badAsset = verifyAssuranceStore({
    storePath: mig.storePath,
    expectedOperationId: "demo-op-svc-a",
    expectedAssetId: other.assetId,
  });
  step("reject-asset-substitution", !badAsset.ok, badAsset.detail);

  writeFileSync(file, content + "TAMPER\n");
  const mutated = await createVerifiedArtifactSnapshot(file, {
    expectedSha256: expected,
    expectedByteLength: Buffer.byteLength(content),
  });
  const blocked = assessExposures([finding], matches, {
    assets: [target],
    artifactIntegrity: [
      {
        sourcePath: file,
        expectedSha256: expected,
        status: mutated.status,
        currentSha256: mutated.sha256,
        checkedAt: mutated.verifiedAt,
        detail: mutated.detail,
      },
    ],
  });
  step(
    "reject-mutated-artifact",
    mutated.status !== "INTACT" && blocked[0]?.state === "UNKNOWN",
    `integrity=${mutated.status} exposure=${blocked[0]?.state}`,
  );

  const report = {
    kind: "pqc-migrate-e2e-exposure-trust-boundary-demo",
    synthetic: true,
    packageVersion: "0.1.0",
    outDir,
    steps,
    allOk: steps.every((s) => s.ok),
  };
  writeFileSync(path.join(outDir, "demo-report.json"), JSON.stringify(report, null, 2));
  console.log(`\nWrote ${path.join(outDir, "demo-report.json")}`);
  console.log(report.allOk ? "DEMO PASS" : "DEMO FAIL");
  process.exit(report.allOk ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

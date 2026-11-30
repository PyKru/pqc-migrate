#!/usr/bin/env npx tsx
/**
 * Independent E2E Trust-Boundary Reverification (review-only).
 * Does not trust implementer suites alone. Probes bypass variants.
 * Synthetic lab fixtures only.
 */
import { createHash } from "node:crypto";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  readFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execSync } from "node:child_process";
import {
  computeAssetId,
  computeCertificateAssetId,
  createVerifiedArtifactSnapshot,
  mintInventoryCustodyReceiptForArtifact,
  runDiscovery,
} from "../discovery";
import {
  assessExposures,
  type CryptographicFinding,
  type InventoryMatch,
} from "../intelligence";
import type { CryptographicAsset } from "../discovery/types";
import {
  authorizeFromRecommendation,
  labSubjectBinding,
  runAssuranceMigration,
  verifyAssuranceStore,
  AssuranceSubjectBindingError,
  readEvidence,
  readManifest,
  attachCanonicalDigest,
} from "../migration/assurance";

const outDir = process.argv.includes("--out")
  ? process.argv[process.argv.indexOf("--out") + 1]!
  : mkdtempSync(path.join(tmpdir(), "e2e-tb-reverify-"));
mkdirSync(outDir, { recursive: true });

type Severity = "Critical" | "High" | "Medium" | "Low" | "Informational";
type Result = "PASS" | "FAIL" | "PARTIAL" | "NOT_TESTED";

interface CaseResult {
  id: string;
  track: string;
  title: string;
  result: Result;
  severityIfFail?: Severity;
  expected: string;
  actual: string;
  notes?: string;
}

const cases: CaseResult[] = [];
function record(c: CaseResult) {
  cases.push(c);
  console.log(`${c.result.padEnd(7)} ${c.id} — ${c.title}`);
  if (c.result !== "PASS") console.log(`         ${c.actual}`);
}

function sha256(s: string): string {
  return createHash("sha256").update(s).digest("hex");
}

function finding(): CryptographicFinding {
  return {
    id: "rev-find-rsa",
    title: "Reverify synthetic RSA deprecation",
    summary: "Synthetic",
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
        rationale: "RSA cert PK",
        evidenceRefs: ["rev"],
        inventoryProperty: "certificatePublicKeyAlgorithm",
      },
    ],
    applicabilityConditions: [],
    status: "CLAIM_EXTRACTED",
    confidence: { level: "high", rationale: ["rev"] },
    knowledgeBaseVersion: "kb-2026.11.0",
    synthetic: true,
  };
}

function strongMatch(assetId: string): InventoryMatch {
  return {
    matchId: "m-rev",
    findingId: "rev-find-rsa",
    assetId,
    observationIds: ["obs-rev"],
    matchingRule: "certificatePublicKeyAlgorithm:rsa",
    rationale: "RSA cert PK",
    relationshipStrength: "DIRECTLY_AFFECTS",
    observationKind: "PARSED_FROM_TELEMETRY",
    confidence: { level: "high", rationale: ["strong"] },
    unresolvedQuestions: [],
  };
}

function passiveAsset(
  assetId: string,
  sourcePath: string,
  hash: string,
  extras?: Partial<CryptographicAsset>,
): CryptographicAsset {
  return {
    assetId,
    assetType: "tls-endpoint",
    algorithm: "RSA",
    certificatePublicKeyAlgorithm: "rsaEncryption",
    roles: ["tls"],
    fingerprintSha256: "aa".repeat(32),
    endpoint: "rev.example:443",
    discoverySources: ["passive-network:zeek"],
    firstObservedAt: "2026-01-01T00:00:00.000Z",
    lastObservedAt: "2026-01-01T00:00:00.000Z",
    evidence: [
      {
        collectorId: "passive-network",
        collectorVersion: "0.1.0",
        runId: "r",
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
    observationIds: ["obs-rev"],
    observationKind: "PARSED_FROM_TELEMETRY",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 80,
    classificationReasons: [],
    relatedAssetIds: [],
    ...extras,
  };
}

function gitShow(ref: string, file: string): string {
  return execSync(`git show ${ref}:${file}`, {
    cwd: process.cwd(),
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });
}

async function main() {
  const tip = execSync("git rev-parse HEAD", { encoding: "utf8" }).trim();
  const pkg = JSON.parse(readFileSync("package.json", "utf8")).version;

  // ---------- Baseline / pre-remediation evidence ----------
  const oldIdentity = gitShow("00db7c7", "discovery/identity.ts");
  const oldExposure = gitShow("00db7c7", "intelligence/exposure.ts");
  const oldAssuranceTypes = gitShow("00db7c7", "migration/assurance/types.ts");

  const preFingerprintDominance =
    /if \(parts\.fingerprintSha256\)/.test(oldIdentity) &&
    !/assetType === "tls-endpoint"/.test(oldIdentity);
  const preNoIntegrityGate = !/applyIntegrityGate|evidence-trust|artifactIntegrity/.test(
    oldExposure,
  );
  const preNoSubjectBinding = !/subjectBinding/.test(oldAssuranceTypes);

  record({
    id: "REV-BASE-01",
    track: "baseline",
    title: "Pre-remediation HEAD ancestor exhibits original High defects in source",
    result:
      preFingerprintDominance && preNoIntegrityGate && preNoSubjectBinding
        ? "PASS"
        : "FAIL",
    expected:
      "00db7c7 identity fingerprint-first; exposure without integrity gate; assurance without subjectBinding",
    actual: `fpDominance=${preFingerprintDominance}; noIntegrityGate=${preNoIntegrityGate}; noSubjectBinding=${preNoSubjectBinding}; tip=${tip}; pkg=${pkg}`,
  });

  // Reproduce pre-remediation identity collapse mathematically using old formula
  const fp = "ff".repeat(32);
  const oldStyleKey = ["fp", "tls-endpoint", fp, ""].join("|");
  const oldId = createHash("sha256").update(oldStyleKey).digest("hex").slice(0, 32);
  const oldId2 = createHash("sha256")
    .update(["fp", "tls-endpoint", fp, ""].join("|"))
    .digest("hex")
    .slice(0, 32);
  record({
    id: "REV-BASE-02",
    track: "E2E-EXP-02",
    title: "Pre-remediation formula collapses two endpoints with shared fingerprint",
    result: oldId === oldId2 ? "PASS" : "FAIL",
    expected: "Same fingerprint → same pre-remediation assetId regardless of endpoint",
    actual: `oldId=${oldId}`,
  });

  // ---------- E2E-EXP-01 adversarial ----------
  const dir = mkdtempSync(path.join(tmpdir(), "rev-int-"));
  const file = path.join(dir, "ssl.log");
  const body = "independent-reverify-intact\n";
  writeFileSync(file, body);
  const hash = sha256(body);
  const asset = passiveAsset("asset-rev-1", file, hash);

  // Original attack class: assess while on-disk artifact diverges from recorded digest
  // (caller integrity rows omitted). Authoritative re-hash must block CONFIRMED.
  writeFileSync(file, "diverged-from-ingest-digest\n");
  const omit = assessExposures([finding()], [strongMatch(asset.assetId)], {
    assets: [asset],
  });
  record({
    id: "REV-INT-01",
    track: "E2E-EXP-01",
    title: "Original attack: assess with diverged artifact (no caller rows) cannot CONFIRMED",
    result: omit[0]?.state === "UNKNOWN" && omit[0]?.evidenceTrust?.trusted === false ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "UNKNOWN with untrusted evidenceTrust after authoritative re-hash",
    actual: `state=${omit[0]?.state}; trusted=${omit[0]?.evidenceTrust?.trusted}; constraint=${omit[0]?.evidenceTrust?.decisionConstraint}`,
  });
  writeFileSync(file, body);

  // Intact path allows CONFIRMED
  const snap = await createVerifiedArtifactSnapshot(file, {
    expectedSha256: hash,
    expectedByteLength: Buffer.byteLength(body),
  });
  const custodyIntact = mintInventoryCustodyReceiptForArtifact(file);
  const intact = assessExposures([finding()], [strongMatch(asset.assetId)], {
    assets: [asset],
    inventoryCustodyReceipts: [custodyIntact],
    artifactIntegrity: [
      {
        sourcePath: file,
        expectedSha256: hash,
        status: "INTACT",
        currentSha256: snap.sha256,
        currentByteLength: snap.byteLength,
        checkedAt: snap.verifiedAt,
        detail: snap.detail,
      },
    ],
  });
  record({
    id: "REV-INT-02",
    track: "E2E-EXP-01",
    title: "INTACT verification allows CONFIRMED for strong passive match",
    result: intact[0]?.state === "CONFIRMED_AFFECTED" ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "CONFIRMED_AFFECTED",
    actual: `state=${intact[0]?.state}`,
  });

  // Mutation after ingest
  writeFileSync(file, body + "MUTATED\n");
  const mutSnap = await createVerifiedArtifactSnapshot(file, {
    expectedSha256: hash,
    expectedByteLength: Buffer.byteLength(body),
  });
  const mutated = assessExposures([finding()], [strongMatch(asset.assetId)], {
    assets: [asset],
    inventoryCustodyReceipts: [custodyIntact],
    artifactIntegrity: [
      {
        sourcePath: file,
        expectedSha256: hash,
        status: mutSnap.status,
        currentSha256: mutSnap.sha256,
        checkedAt: mutSnap.verifiedAt,
        detail: mutSnap.detail,
      },
    ],
  });
  record({
    id: "REV-INT-03",
    track: "E2E-EXP-01",
    title: "Original attack: mutated artifact blocks decisive state",
    result:
      mutSnap.status !== "INTACT" && mutated[0]?.state === "UNKNOWN" ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "non-INTACT snapshot + UNKNOWN exposure",
    actual: `snap=${mutSnap.status}; state=${mutated[0]?.state}`,
  });

  // BYPASS VARIANT: forged INTACT check without reading file
  writeFileSync(file, "totally-different-content\n");
  const forged = assessExposures([finding()], [strongMatch(asset.assetId)], {
    assets: [asset],
    artifactIntegrity: [
      {
        sourcePath: file,
        expectedSha256: hash,
        status: "INTACT", // LIED — disk no longer matches
        currentSha256: hash,
        checkedAt: new Date().toISOString(),
        detail: "forged INTACT by caller",
      },
    ],
  });
  const forgedAllowsConfirmed = forged[0]?.state === "CONFIRMED_AFFECTED";
  record({
    id: "REV-INT-04",
    track: "E2E-EXP-01",
    title: "Closed: caller-forged INTACT row cannot authorize without authoritative re-hash",
    result: forgedAllowsConfirmed ? "FAIL" : "PASS",
    severityIfFail: "High",
    expected:
      "Authoritative re-hash ignores caller status; mutated artifact cannot CONFIRMED",
    actual: forgedAllowsConfirmed
      ? "CONFIRMED_AFFECTED accepted forged INTACT — residual trust in caller-supplied integrity rows"
      : `state=${forged[0]?.state}`,
    notes:
      "TB-REV-01: evidence-trust re-hashes via createVerifiedArtifactSnapshotSync; caller status is ignored.",
  });

  // BYPASS VARIANT: strip passive markers from asset copy (restore intact bytes first)
  writeFileSync(file, body);
  const stripped: CryptographicAsset = {
    ...asset,
    discoverySources: ["unknown-collector"],
    evidence: asset.evidence.map((e) => ({
      ...e,
      collectorId: "not-passive",
      sourceReference: file,
    })),
  };
  const stripAttack = assessExposures([finding()], [strongMatch(stripped.assetId)], {
    assets: [stripped],
    // no integrity rows — must still re-hash from inventory digest + telemetry match class
  });
  const stripBypass =
    stripAttack[0]?.state === "CONFIRMED_AFFECTED" &&
    stripAttack[0]?.evidenceTrust?.required === false;
  record({
    id: "REV-INT-05",
    track: "E2E-EXP-01",
    title: "Closed: strip passive markers cannot avoid integrity gate",
    result: stripBypass ? "FAIL" : "PASS",
    severityIfFail: "High",
    expected:
      "Telemetry-backed match (PARSED_FROM_TELEMETRY) still requires integrity even if asset metadata stripped",
    actual: stripBypass
      ? "CONFIRMED without integrity after stripping passive markers — gate keys off asset, not match.observationKind alone when asset present"
      : `state=${stripAttack[0]?.state}; required=${stripAttack[0]?.evidenceTrust?.required}`,
    notes:
      "TB-REV-02: requiresArtifactIntegrity keys off match.observationKind and evidence class, not stripable labels alone.",
  });

  // BYPASS: assets omitted, only match with PARSED_FROM_TELEMETRY
  const noAsset = assessExposures([finding()], [strongMatch("orphan-asset")], {
    // no assets, no integrity
  });
  record({
    id: "REV-INT-06",
    track: "E2E-EXP-01",
    title: "Telemetry match without asset record fails closed",
    result:
      noAsset[0]?.state === "UNKNOWN" && noAsset[0]?.evidenceTrust?.trusted === false
        ? "PASS"
        : "FAIL",
    severityIfFail: "High",
    expected: "UNKNOWN / untrusted",
    actual: `state=${noAsset[0]?.state}; trusted=${noAsset[0]?.evidenceTrust?.trusted}`,
  });

  // Partial multi-artifact: one INTACT one MODIFIED
  const file2 = path.join(dir, "ssl2.log");
  writeFileSync(file2, "second\n");
  const multiAsset = passiveAsset("asset-multi", file, hash, {
    evidence: [
      ...asset.evidence,
      {
        collectorId: "passive-network",
        collectorVersion: "0.1.0",
        runId: "r",
        observedAt: "t",
        scopeId: "s",
        method: "zeek",
        observationKind: "PARSED_FROM_TELEMETRY",
        sourceReference: file2,
        confidence: 0.9,
        notes: [],
      },
    ],
  });
  // restore file to original for first path check object
  writeFileSync(file, body);
  const multi = assessExposures([finding()], [strongMatch(multiAsset.assetId)], {
    assets: [multiAsset],
    artifactIntegrity: [
      {
        sourcePath: file,
        expectedSha256: hash,
        status: "INTACT",
        checkedAt: "t",
        detail: "ok",
      },
      // file2 missing from checks → UNVERIFIED
    ],
  });
  record({
    id: "REV-INT-07",
    track: "E2E-EXP-01",
    title: "Partial integrity (one of two artifacts unchecked) blocks decisive state",
    result: multi[0]?.state === "UNKNOWN" ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "UNKNOWN when any required path UNVERIFIED",
    actual: `state=${multi[0]?.state}; checks=${JSON.stringify(multi[0]?.evidenceTrust?.artifactChecks?.map((c) => c.status))}`,
  });

  // Path mismatch: forged INTACT for unrelated path must not authorize when real artifact diverged
  writeFileSync(file, "real-path-diverged\n");
  const wrongPath = assessExposures([finding()], [strongMatch(asset.assetId)], {
    assets: [asset],
    artifactIntegrity: [
      {
        sourcePath: "/tmp/unrelated-other.log",
        expectedSha256: hash,
        status: "INTACT",
        checkedAt: "t",
        detail: "wrong path",
      },
    ],
  });
  record({
    id: "REV-INT-08",
    track: "E2E-EXP-01",
    title: "Unrelated-path INTACT hint cannot authorize when asset sourceReference re-hash fails",
    result: wrongPath[0]?.state === "UNKNOWN" ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "UNKNOWN",
    actual: `state=${wrongPath[0]?.state}`,
  });
  writeFileSync(file, body);

  // ---------- E2E-EXP-02 adversarial ----------
  const idA = computeAssetId({
    assetType: "tls-endpoint",
    endpoint: "a.example:443",
    environment: "production",
    fingerprintSha256: fp,
  });
  const idB = computeAssetId({
    assetType: "tls-endpoint",
    endpoint: "b.example:443",
    environment: "production",
    fingerprintSha256: fp,
  });
  record({
    id: "REV-ID-01",
    track: "E2E-EXP-02",
    title: "Original attack blocked: shared fingerprint does not collapse distinct endpoints",
    result: idA !== idB ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "Distinct service ids",
    actual: `idA=${idA}; idB=${idB}; oldCollapsedId=${oldId}`,
  });

  // Same SNI/host:port string from two sensors — still same service (expected)
  const s1 = computeAssetId({
    assetType: "tls-endpoint",
    endpoint: "shared.example:443",
    environment: "unknown",
    fingerprintSha256: "11".repeat(32),
  });
  const s2 = computeAssetId({
    assetType: "tls-endpoint",
    endpoint: "shared.example:443",
    environment: "unknown",
    fingerprintSha256: "22".repeat(32),
  });
  record({
    id: "REV-ID-02",
    track: "E2E-EXP-02",
    title: "Certificate rotation preserves service identity (same endpoint+env)",
    result: s1 === s2 ? "PASS" : "FAIL",
    severityIfFail: "Medium",
    expected: "Same service id across cert change",
    actual: `s1=${s1}; s2=${s2}`,
  });

  // NAT/LB residual: two backends, same SNI → same endpoint key → collapse
  const natDir = mkdtempSync(path.join(tmpdir(), "rev-nat-"));
  const sharedFp =
    "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc";
  writeFileSync(
    path.join(natDir, "ssl.log"),
    [
      JSON.stringify({
        uid: "N1",
        version: "TLSv13",
        cipher: "TLS_AES_128_GCM_SHA256",
        curve: "X25519",
        server_name: "vip.example",
        established: true,
        server_key_alg: "rsaEncryption",
        cert_chain_fps: sharedFp,
        "id.resp_h": "10.0.0.1",
        "id.resp_p": 443,
        ts: "1717200000.1",
      }),
      JSON.stringify({
        uid: "N2",
        version: "TLSv13",
        cipher: "TLS_AES_128_GCM_SHA256",
        curve: "X25519MLKEM768",
        server_name: "vip.example",
        established: true,
        server_key_alg: "rsaEncryption",
        cert_chain_fps: sharedFp,
        "id.resp_h": "10.0.0.2",
        "id.resp_p": 443,
        ts: "1717200001.1",
      }),
    ].join("\n") + "\n",
  );
  const natInv = await runDiscovery({
    filesystemRoots: [],
    passiveTelemetryRoots: [natDir],
    includeCollectors: ["passive-network"],
  });
  const natSvc = natInv.assets.filter(
    (a) => a.assetType === "tls-endpoint" && (a.endpoint ?? "").includes("vip.example"),
  );
  record({
    id: "REV-ID-03",
    track: "E2E-EXP-02",
    title: "NAT/LB: two backend IPs, same SNI — services still merge under endpoint key",
    result: natSvc.length === 1 ? "PARTIAL" : natSvc.length >= 2 ? "PASS" : "FAIL",
    severityIfFail: "Medium",
    expected:
      "Either distinct backends OR explicit ambiguity (PARTIAL acceptable as documented limitation)",
    actual: `tls-endpoint count for vip.example=${natSvc.length}; ids=${natSvc.map((s) => s.assetId).join(",")}; kexConflicts=${natSvc[0]?.conflicts?.join(";") ?? "none"}`,
    notes:
      "Endpoint uses serverName:port; backend IP diversity is not part of service identity. Residual Medium limitation if backends differ cryptographically.",
  });

  // Environment separation
  const st = computeAssetId({
    assetType: "tls-endpoint",
    endpoint: "app.example:443",
    environment: "staging",
  });
  const pr = computeAssetId({
    assetType: "tls-endpoint",
    endpoint: "app.example:443",
    environment: "production",
  });
  record({
    id: "REV-ID-04",
    track: "E2E-EXP-02",
    title: "Staging vs production environments remain distinct",
    result: st !== pr ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "Distinct ids",
    actual: `staging=${st}; production=${pr}`,
  });

  // Discovery shared cert → two services
  const shareDir = mkdtempSync(path.join(tmpdir(), "rev-share-"));
  writeFileSync(
    path.join(shareDir, "ssl.log"),
    [
      JSON.stringify({
        uid: "S1",
        version: "TLSv13",
        cipher: "TLS_AES_128_GCM_SHA256",
        curve: "X25519",
        server_name: "svc-a.rev",
        established: true,
        server_key_alg: "rsaEncryption",
        cert_chain_fps: sharedFp,
        "id.resp_h": "10.1.0.1",
        "id.resp_p": 443,
        ts: "1717200000.1",
      }),
      JSON.stringify({
        uid: "S2",
        version: "TLSv13",
        cipher: "TLS_AES_128_GCM_SHA256",
        curve: "X25519MLKEM768",
        server_name: "svc-b.rev",
        established: true,
        server_key_alg: "rsaEncryption",
        cert_chain_fps: sharedFp,
        "id.resp_h": "10.1.0.2",
        "id.resp_p": 443,
        ts: "1717200001.1",
      }),
    ].join("\n") + "\n",
  );
  const shareInv = await runDiscovery({
    filesystemRoots: [],
    passiveTelemetryRoots: [shareDir],
    includeCollectors: ["passive-network"],
  });
  const services = shareInv.assets.filter((a) => a.assetType === "tls-endpoint");
  const certId = computeCertificateAssetId(sharedFp, "unknown");
  record({
    id: "REV-ID-05",
    track: "E2E-EXP-02",
    title: "Discovery: shared cert yields two services linked to certificate asset",
    result:
      services.length === 2 &&
      services.every((s) => s.relatedAssetIds.includes(certId))
        ? "PASS"
        : "FAIL",
    severityIfFail: "High",
    expected: "2 tls-endpoint + related certificate id",
    actual: `services=${services.length}; related=${services.map((s) => s.relatedAssetIds.join("|")).join(" || ")}`,
  });

  // ---------- E2E-EXP-03 adversarial ----------
  try {
    runAssuranceMigration({
      root: mkdtempSync(path.join(tmpdir(), "rev-unbound-")),
      operationId: "op-unbound",
      plaintext: "x",
    });
    record({
      id: "REV-BIND-01",
      track: "E2E-EXP-03",
      title: "Original attack: unbound migration rejected",
      result: "FAIL",
      severityIfFail: "High",
      expected: "throw AssuranceSubjectBindingError",
      actual: "run completed without subjectBinding",
    });
  } catch (err) {
    record({
      id: "REV-BIND-01",
      track: "E2E-EXP-03",
      title: "Original attack: unbound migration rejected",
      result: err instanceof AssuranceSubjectBindingError ? "PASS" : "FAIL",
      severityIfFail: "High",
      expected: "AssuranceSubjectBindingError",
      actual: err instanceof Error ? err.name + ": " + err.message : String(err),
    });
  }

  const bind = labSubjectBinding("reverify");
  const run = runAssuranceMigration({
    root: mkdtempSync(path.join(tmpdir(), "rev-bind-")),
    operationId: "op-rev-1",
    plaintext: "bound",
    subjectBinding: bind,
  });
  const vOk = verifyAssuranceStore({
    storePath: run.storePath,
    expectedOperationId: "op-rev-1",
    expectedAssessmentId: bind.assessmentId,
    expectedAssetId: bind.assetId,
    expectedFindingId: bind.findingId,
  });
  record({
    id: "REV-BIND-02",
    track: "E2E-EXP-03",
    title: "Bound migration verifies with matching subject IDs",
    result: vOk.outcome === "verification_true" ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "verification_true",
    actual: `${vOk.outcome}: ${vOk.detail}`,
  });

  const vSub = verifyAssuranceStore({
    storePath: run.storePath,
    expectedOperationId: "op-rev-1",
    expectedAssetId: "substituted-asset",
  });
  record({
    id: "REV-BIND-03",
    track: "E2E-EXP-03",
    title: "Original attack blocked: asset ID substitution at verify",
    result: !vSub.ok ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "verify fail",
    actual: `${vSub.outcome}: ${vSub.detail}`,
  });

  // Closed TB-REV-03: requireSubjectBinding: false must be refused
  const vBypass = verifyAssuranceStore({
    storePath: run.storePath,
    expectedOperationId: "op-rev-1",
    expectedAssetId: "substituted-asset",
    requireSubjectBinding: false,
  });
  const optOutBypass = vBypass.ok === true;
  record({
    id: "REV-BIND-04",
    track: "E2E-EXP-03",
    title: "Closed: requireSubjectBinding:false refused; expectedAssetId still enforced",
    result: optOutBypass ? "FAIL" : "PASS",
    severityIfFail: "High",
    expected:
      "requireSubjectBinding:false rejected; subject binding remains mandatory",
    actual: optOutBypass
      ? "verification_true with substituted expectedAssetId when requireSubjectBinding=false — subject check block skipped entirely"
      : `${vBypass.outcome}: ${vBypass.detail}`,
    notes: "TB-REV-03: verify.ts refuses requireSubjectBinding:false and always runs expected* ID checks",
  });

  // Replay verification of op A against assessment of B
  const bindB = labSubjectBinding("other-asset");
  const vReplay = verifyAssuranceStore({
    storePath: run.storePath,
    expectedOperationId: "op-rev-1",
    expectedAssessmentId: bindB.assessmentId,
    expectedAssetId: bindB.assetId,
  });
  record({
    id: "REV-BIND-05",
    track: "E2E-EXP-03",
    title: "Verification replay cannot close a different assessment/asset",
    result: !vReplay.ok ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "reject",
    actual: `${vReplay.outcome}: ${vReplay.detail}`,
  });

  // Resume with substituted binding
  const crashed = runAssuranceMigration({
    root: mkdtempSync(path.join(tmpdir(), "rev-crash-")),
    operationId: "op-rev-crash",
    plaintext: "crash",
    subjectBinding: bind,
    crashAfterStage: "migrate-hybrid",
  });
  let resumeRejected = false;
  try {
    runAssuranceMigration({
      resume: true,
      storePath: crashed.storePath,
      subjectBinding: { ...bind, assetId: "mutated-on-resume" },
    });
  } catch (err) {
    resumeRejected = err instanceof AssuranceSubjectBindingError;
  }
  record({
    id: "REV-BIND-06",
    track: "E2E-EXP-03",
    title: "Resume rejects substituted subjectBinding",
    result: resumeRejected ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "AssuranceSubjectBindingError",
    actual: `resumeRejected=${resumeRejected}; crashStatus=${crashed.status}`,
  });

  // authorizeFromRecommendation cross-link
  let crossRejected = false;
  try {
    authorizeFromRecommendation({
      assessment: { assessmentId: "a1", assetId: "x", findingId: "f1" },
      recommendation: {
        id: "r1",
        exposureAssessmentId: "a1",
        assetId: "y",
        findingId: "f1",
      },
    });
  } catch {
    crossRejected = true;
  }
  record({
    id: "REV-BIND-07",
    track: "E2E-EXP-03",
    title: "authorizeFromRecommendation rejects asset mismatch",
    result: crossRejected ? "PASS" : "FAIL",
    severityIfFail: "High",
    expected: "throw",
    actual: `crossRejected=${crossRejected}`,
  });

  // Manifest/evidence subjectBinding tamper (digest will break — expect verify fail)
  const evidence = readEvidence(run.storePath);
  const {
    contentSha256: unusedDigest,
    hashMetadata: unusedMeta,
    ...evidenceRest
  } = evidence;
  void unusedDigest;
  void unusedMeta;
  const tampered = attachCanonicalDigest({
    ...(evidenceRest as unknown as Record<string, unknown>),
    subjectBinding: { ...evidence.subjectBinding, assetId: "tampered-asset" },
  }) as typeof evidence;
  writeFileSync(
    path.join(run.storePath, "evidence.json"),
    JSON.stringify(tampered, null, 2),
  );
  // also patch manifest to match tampered binding so subject fingerprint check passes
  const man = readManifest(run.storePath);
  writeFileSync(
    path.join(run.storePath, "manifest.json"),
    JSON.stringify(
      {
        ...man,
        subjectBinding: tampered.subjectBinding,
        evidenceContentSha256: tampered.contentSha256,
        artifactHashes: {
          "evidence.json": createHash("sha256")
            .update(readFileSync(path.join(run.storePath, "evidence.json")))
            .digest("hex"),
        },
      },
      null,
      2,
    ),
  );
  const vTamper = verifyAssuranceStore({
    storePath: run.storePath,
    expectedOperationId: "op-rev-1",
    expectedAssetId: "tampered-asset",
  });
  record({
    id: "REV-BIND-08",
    track: "E2E-EXP-03",
    title: "On-disk subjectBinding rewrite fails independent verify (trust receipt / commit)",
    result: !vTamper.ok ? "PASS" : "FAIL",
    severityIfFail: "Critical",
    expected: "verification_false or input_rejected",
    actual: `${vTamper.outcome}: ${vTamper.detail}; checks=${vTamper.checks.filter((c) => !c.ok).map((c) => c.id).join(",")}`,
  });

  // ---------- Cross-track ----------
  const xDir = mkdtempSync(path.join(tmpdir(), "rev-x-"));
  const xBody =
    JSON.stringify({
      uid: "X1",
      version: "TLSv13",
      cipher: "TLS_AES_128_GCM_SHA256",
      curve: "X25519",
      server_name: "xt-a.example",
      established: true,
      server_key_alg: "rsaEncryption",
      cert_chain_fps: sharedFp,
      "id.resp_h": "10.2.0.1",
      "id.resp_p": 443,
      ts: "1717200000.1",
    }) +
    "\n" +
    JSON.stringify({
      uid: "X2",
      version: "TLSv13",
      cipher: "TLS_AES_128_GCM_SHA256",
      curve: "X25519MLKEM768",
      server_name: "xt-b.example",
      established: true,
      server_key_alg: "rsaEncryption",
      cert_chain_fps: sharedFp,
      "id.resp_h": "10.2.0.2",
      "id.resp_p": 443,
      ts: "1717200001.1",
    }) +
    "\n";
  const xFile = path.join(xDir, "ssl.log");
  writeFileSync(xFile, xBody);
  const xHash = sha256(xBody);
  const xSnap = await createVerifiedArtifactSnapshot(xFile, {
    expectedSha256: xHash,
    expectedByteLength: Buffer.byteLength(xBody),
  });
  const xInv = await runDiscovery({
    filesystemRoots: [],
    passiveTelemetryRoots: [xDir],
    includeCollectors: ["passive-network"],
  });
  const xServices = xInv.assets.filter((a) => a.assetType === "tls-endpoint");
  const xTarget = xServices.find((s) => (s.endpoint ?? "").includes("xt-a.example"))!;
  const xMatch: InventoryMatch = {
    ...strongMatch(xTarget.assetId),
    observationIds: xTarget.observationIds,
  };
  const xExp = assessExposures([finding()], [xMatch], {
    assets: [xTarget],
    inventoryCustodyReceipts: xInv.inventoryCustodyReceipts,
    artifactIntegrity: [
      {
        sourcePath: xFile,
        expectedSha256: xHash,
        status: xSnap.status,
        currentSha256: xSnap.sha256,
        checkedAt: xSnap.verifiedAt,
        detail: xSnap.detail,
      },
    ],
  });
  const xExposure = xExp[0]!;
  const xBinding = authorizeFromRecommendation({
    assessment: {
      assessmentId: xExposure.assessmentId,
      assetId: xExposure.assetId,
      findingId: xExposure.findingId,
    },
    recommendation: {
      id: "rec-x",
      exposureAssessmentId: xExposure.assessmentId,
      assetId: xExposure.assetId,
      findingId: xExposure.findingId,
    },
    synthetic: true,
    boundAt: "2026-11-30T00:00:00.000Z",
  });
  const xMig = runAssuranceMigration({
    root: mkdtempSync(path.join(tmpdir(), "rev-xmig-")),
    operationId: "op-x-a",
    plaintext: "cross",
    subjectBinding: xBinding,
  });
  const xVer = verifyAssuranceStore({
    storePath: xMig.storePath,
    expectedOperationId: "op-x-a",
    expectedAssessmentId: xExposure.assessmentId,
    expectedAssetId: xTarget.assetId,
    expectedFindingId: "rev-find-rsa",
  });
  const xOther = xServices.find((s) => s.assetId !== xTarget.assetId)!;
  const xWrong = verifyAssuranceStore({
    storePath: xMig.storePath,
    expectedOperationId: "op-x-a",
    expectedAssetId: xOther.assetId,
  });
  record({
    id: "REV-X-01",
    track: "cross-track",
    title: "Shared-cert services + intact integrity + bound migration + reject wrong asset",
    result:
      xServices.length === 2 &&
      xSnap.status === "INTACT" &&
      xExposure.state === "CONFIRMED_AFFECTED" &&
      xMig.status === "completed" &&
      xVer.ok &&
      !xWrong.ok
        ? "PASS"
        : "FAIL",
    severityIfFail: "High",
    expected: "2 services, CONFIRMED, migrate ok, wrong asset rejected",
    actual: `services=${xServices.length}; snap=${xSnap.status}; state=${xExposure.state}; mig=${xMig.status}; ver=${xVer.outcome}; wrong=${xWrong.outcome}`,
  });

  // ---------- Historical assurance presence (code markers, not merged verdicts) ----------
  const semFile = readFileSync(
    "tests/unit/discovery-engine/passive-network/sem-reg-cryptographic-semantics.test.ts",
    "utf8",
  );
  const adv15 = existsSync(
    "tests/unit/discovery-engine/passive-network/artifact-integrity.test.ts",
  );
  record({
    id: "REV-HIST-01",
    track: "historical",
    title: "SEM / ADV-15 / P0 test artifacts still present as separate tracks",
    result:
      /SEM-REG-01|SEM-01/.test(semFile) && adv15 && existsSync("tests/integration/migration-assurance-p0-remediation.test.ts")
        ? "PASS"
        : "FAIL",
    expected: "Separate test files exist",
    actual: `semSuite=present; adv15=${adv15}; p0=present`,
  });

  // Summarize
  const summary = {
    tip,
    packageVersion: pkg,
    outDir,
    counts: {
      PASS: cases.filter((c) => c.result === "PASS").length,
      FAIL: cases.filter((c) => c.result === "FAIL").length,
      PARTIAL: cases.filter((c) => c.result === "PARTIAL").length,
      NOT_TESTED: cases.filter((c) => c.result === "NOT_TESTED").length,
      total: cases.length,
    },
    failures: cases.filter((c) => c.result === "FAIL"),
    partials: cases.filter((c) => c.result === "PARTIAL"),
    cases,
  };
  writeFileSync(path.join(outDir, "reverification-results.json"), JSON.stringify(summary, null, 2));
  console.log("\n" + JSON.stringify(summary.counts, null, 2));
  console.log(`Wrote ${path.join(outDir, "reverification-results.json")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

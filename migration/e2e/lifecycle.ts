import path from "node:path";
import { discoverCryptoEstate } from "../discovery";
import { assessDiscovery, loadRiskWeights } from "../assessment";
import { assessMaturity } from "../../engines/risk/maturity";
import { buildFoundationReportBundle, renderFoundationReport } from "../../core/reporting/discovery-report";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";
import { assessSshConfigs } from "../../infrastructure/ssh/assess";
import { createHybridKeyring, utf8Encode } from "../../core/crypto";
import { roundTripProof } from "../validation";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
} from "../execution";
import {
  createMigrationCheckpoint,
  restoreFromCheckpoint,
} from "../rollback";
import {
  clearOperationEvidence,
  evidenceChainHead,
  fingerprintConfig,
  getOperationEvidence,
  recordOperationEvidence,
} from "../../core/evidence/operation-evidence";
import { getProvider, listProviders } from "../../core/providers";

export interface E2ELifecycleResult {
  rootPath: string;
  discoveryIds: string[];
  inventoryConsistent: boolean;
  evidenceRetained: boolean;
  assessmentReproducible: boolean;
  recommendationsMatchPurpose: boolean;
  cryptoValidated: boolean;
  migrationRollbackOk: boolean;
  reportFormats: { json: boolean; csv: boolean; html: boolean };
  failures: string[];
  evidenceChain: string;
  evidenceCount: number;
}

/**
 * End-to-end DISCOVER → ASSESS → PROTECT → MIGRATE → VALIDATE → AUDIT
 * against a synthetic estate. Non-destructive; uses in-memory migration demo.
 */
export async function runE2ELifecycle(
  rootPath: string,
): Promise<E2ELifecycleResult> {
  clearOperationEvidence();
  const failures: string[] = [];
  const abs = path.resolve(rootPath);

  const discovery = await discoverCryptoEstate(abs, { deep: true });
  recordOperationEvidence({
    result: discovery.dependencies.length > 0 ? "pass" : "fail",
    validationStatus: "discovery-complete",
    detail: `Discovered ${discovery.dependencies.length} dependencies`,
    reference: abs,
    configFingerprint: fingerprintConfig(discovery.summary),
    meta: { total: discovery.summary.total, readOnly: true },
  });
  if (!discovery.readOnly) failures.push("discovery mutated readOnly flag");

  const discoveryIds = discovery.dependencies.map((d) => d.id);
  const evidenceRetained = discovery.dependencies.every(
    (d) => Boolean(d.evidenceReference) && Boolean(d.confidence),
  );
  if (!evidenceRetained) failures.push("missing evidence/confidence on inventory");

  const certs = await inventoryCertificates(abs);
  recordOperationEvidence({
    result: certs.certificates.length > 0 ? "pass" : "partial",
    validationStatus: "certificate-inventory",
    detail: `Certificates=${certs.summary.total} rsa=${certs.summary.rsaCount} ec=${certs.summary.ecCount}`,
    algorithm: "X.509",
    meta: { derCount: certs.summary.derCount },
  });

  const tls = await assessTlsConfigs(abs);
  const ssh = await assessSshConfigs(abs);
  recordOperationEvidence({
    result: "pass",
    validationStatus: "infrastructure-assess",
    detail: `TLS findings=${tls.findings.length} SSH findings=${ssh.findings.length}`,
  });

  const weights = await loadRiskWeights();
  const assessment1 = assessDiscovery(discovery, weights);
  const assessment2 = assessDiscovery(discovery, weights);
  const assessmentReproducible =
    assessment1.organizationScore === assessment2.organizationScore &&
    assessment1.assets.length === assessment2.assets.length &&
    assessment1.assets.every(
      (a, i) =>
        a.dependencyId === assessment2.assets[i]?.dependencyId &&
        a.score === assessment2.assets[i]?.score,
    );
  if (!assessmentReproducible) failures.push("assessment not reproducible");

  recordOperationEvidence({
    result: assessmentReproducible ? "pass" : "fail",
    validationStatus: "risk-assessment",
    detail: `orgScore=${assessment1.organizationScore}`,
    configFingerprint: fingerprintConfig(assessment1.weights),
  });

  const byId = new Map(discovery.dependencies.map((d) => [d.id, d]));
  const { buildRecommendation } = await import(
    "../../core/reporting/recommendations"
  );
  const recommendationsMatchPurpose = assessment1.assets.every((a) => {
    const dep = byId.get(a.dependencyId);
    const rec = buildRecommendation(dep, a, a.category);
    if (!dep) return true;
    if (dep.purpose === "certificate-auth") {
      return /Certificate\/TLS/i.test(rec.recommendedApproach);
    }
    if (dep.purpose === "digital-signature") {
      return /ML-DSA|signature/i.test(rec.recommendedApproach);
    }
    return rec.purpose === dep.purpose;
  });
  if (!recommendationsMatchPurpose) {
    failures.push("recommendations mismatched purpose");
  }

  const providers = listProviders();
  const provider = getProvider("noble-post-quantum");
  recordOperationEvidence({
    result: provider ? "pass" : "fail",
    validationStatus: "provider-select",
    providerId: "noble-post-quantum",
    detail: `providers=${providers.map((p) => p.id).join(",")}`,
  });

  const keyring = createHybridKeyring();
  const proof = roundTripProof(keyring, "hybrid-dual", "e2e-lifecycle");
  const cryptoValidated =
    proof.ok === true && proof.rsaOnlyOk === true && proof.pqOnlyOk === true;
  if (!cryptoValidated) failures.push("hybrid crypto validation failed");
  recordOperationEvidence({
    result: cryptoValidated ? "pass" : "fail",
    validationStatus: "pqc-roundtrip",
    providerId: keyring.providerId,
    algorithm: keyring.kemId,
    parameterSet: keyring.signatureId,
    detail: "hybrid-dual rsa+pq exclusive paths",
  });

  const plaintext = "synthetic-historical-payroll-record";
  const legacy = sealLegacyRsaDemo(utf8Encode(plaintext), keyring);
  const migrated = migrateLegacyBlob({
    legacy,
    keyring,
    targetPhase: "hybrid-dual",
    authorize: true,
    dryRun: false,
    actor: "e2e",
  });
  const checkpoint = createMigrationCheckpoint({
    phaseBefore: "rsa-legacy",
    phaseAfter: "hybrid-dual",
    legacyBlob: legacy,
    hybridEnvelope: migrated.envelope,
    plaintext,
  });
  const restored = restoreFromCheckpoint({ checkpoint, keyring });
  const migrationRollbackOk =
    restored.matchesCheckpoint &&
    restored.plaintext === plaintext &&
    restored.recoveredFrom === "legacy-rsa";
  if (!migrationRollbackOk) failures.push("migration rollback/integrity failed");
  // Original legacy blob object still present (non-destructive)
  if (!legacy.ciphertext) failures.push("legacy ciphertext missing");

  recordOperationEvidence({
    result: migrationRollbackOk ? "pass" : "fail",
    validationStatus: "historical-rsa-migrate-rollback",
    algorithm: "RSA-OAEP+ML-KEM hybrid",
    detail: "legacy retained; checkpoint restore matched hash",
    reference: checkpoint.id,
  });

  const maturity = assessMaturity({
    discovery,
    assessment: assessment1,
    hasMigrationPlan: true,
    hasPqcRoundTripProof: proof.ok,
    activePhase: "hybrid-dual",
  });
  const bundle = buildFoundationReportBundle({
    discovery,
    assessment: assessment1,
    maturity,
  });
  const json = renderFoundationReport(bundle, "json");
  const csv = renderFoundationReport(bundle, "csv");
  const html = renderFoundationReport(bundle, "html");
  const reportFormats = {
    json: json.includes("PQC Migrate") && json.includes(discovery.rootPath),
    csv: csv.includes("priority") && csv.includes("category"),
    html: html.includes("Executive summary"),
  };
  if (!reportFormats.json || !reportFormats.csv || !reportFormats.html) {
    failures.push("report format incomplete");
  }
  recordOperationEvidence({
    result:
      reportFormats.json && reportFormats.csv && reportFormats.html
        ? "pass"
        : "fail",
    validationStatus: "audit-report",
    detail: "json/csv/html local reports",
    configFingerprint: fingerprintConfig({
      maturity: maturity.level,
      recommendations: bundle.recommendations.length,
    }),
  });

  // Inventory id consistency after re-discovery
  const rediscovery = await discoverCryptoEstate(abs, { deep: true });
  const inventoryConsistent = discoveryIds.every((id) =>
    rediscovery.dependencies.some((d) => d.id === id),
  );
  if (!inventoryConsistent) failures.push("inventory ids unstable across scans");

  // Failures must not wipe prior inventory evidence
  const evidenceCount = getOperationEvidence(500).length;
  if (evidenceCount < 5) failures.push("insufficient audit evidence");

  return {
    rootPath: abs,
    discoveryIds,
    inventoryConsistent,
    evidenceRetained,
    assessmentReproducible,
    recommendationsMatchPurpose,
    cryptoValidated,
    migrationRollbackOk,
    reportFormats,
    failures,
    evidenceChain: evidenceChainHead(),
    evidenceCount,
  };
}

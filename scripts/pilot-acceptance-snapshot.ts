#!/usr/bin/env tsx
import path from "node:path";
import { writeFileSync } from "node:fs";
import { discoverCryptoEstate } from "../migration/discovery";
import { assessEncryptedData } from "../migration/discovery/encrypted-data";
import { inventoryCertificates } from "../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../infrastructure/tls/assess";
import { assessSshConfigs } from "../infrastructure/ssh/assess";
import { assessDiscovery, loadRiskWeights } from "../migration/assessment";
import { assessMaturity } from "../engines/risk/maturity";
import { buildFoundationReportBundle } from "../core/reporting/discovery-report";
import { buildSequencingReport } from "../migration/planning/dependency-map";

async function main() {
  const estate = path.resolve(
    process.argv[2] || path.join(__dirname, "../examples/enterprise-estate"),
  );
  const discovery = await discoverCryptoEstate(estate, { deep: true });
  const encrypted = await assessEncryptedData(estate);
  const certs = await inventoryCertificates(estate);
  const tls = await assessTlsConfigs(estate);
  const ssh = await assessSshConfigs(estate);
  const assessment = assessDiscovery(
    discovery,
    await loadRiskWeights(),
    encrypted,
  );
  const maturity = assessMaturity({
    discovery,
    assessment,
    hasMigrationPlan: true,
    hasPqcRoundTripProof: true,
    activePhase: "rsa-legacy",
  });
  const sequencing = buildSequencingReport({
    discovery,
    assessment,
    certificates: certs,
    tls,
    encrypted,
  });
  const bundle = buildFoundationReportBundle({
    discovery,
    assessment,
    maturity,
  });
  const byAlgorithm: Record<string, number> = {};
  for (const d of discovery.dependencies) {
    byAlgorithm[d.algorithm] = (byAlgorithm[d.algorithm] || 0) + 1;
  }
  const snapshot = {
    productVersion: "0.1.0",
    estate,
    assessedAt: new Date().toISOString(),
    discoverySummary: discovery.summary,
    byAlgorithm,
    certSummary: certs.summary,
    tlsSummary: tls.summary,
    sshSummary: ssh.summary,
    encryptedSummary: encrypted.summary,
    categoryDistribution: assessment.categoryDistribution,
    organizationScore: assessment.organizationScore,
    quantumReadiness: assessment.quantumReadiness,
    maturity: { level: maturity.level, label: maturity.label },
    sequencingWaves: sequencing.waves.map((w) => ({
      wave: w.wave,
      title: w.title,
      rationale: w.rationale,
      nodeCount: w.nodeIds.length,
    })),
    executiveSummary: sequencing.executiveSummary,
    topRecommendations: bundle.recommendations.slice(0, 10).map((r) => ({
      priority: r.priority,
      category: r.riskCategory,
      algorithm: r.algorithm,
      purpose: r.purpose,
      score: r.riskScore,
      approach: r.recommendedApproach,
      path: r.path,
    })),
    recommendationCount: bundle.recommendations.length,
  };
  const out = path.join(
    __dirname,
    "../docs/evidence/pilot-acceptance-snapshot.json",
  );
  writeFileSync(out, JSON.stringify(snapshot, null, 2));
  console.log(JSON.stringify(snapshot, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

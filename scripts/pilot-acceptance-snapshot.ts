#!/usr/bin/env tsx
import path from "node:path";
import { writeFileSync } from "node:fs";
import { discoverCryptoEstate } from "../migration/discovery";
import { assessEncryptedData } from "../migration/discovery/encrypted-data";
import { inventoryCertificates } from "../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../infrastructure/tls/assess";
import { assessSshConfigs } from "../infrastructure/ssh/assess";
import {
  assessDiscovery,
  loadRiskWeights,
  parseRiskPosture,
  type RiskPosture,
} from "../migration/assessment";
import { assessMaturity } from "../engines/risk/maturity";
import { buildFoundationReportBundle } from "../core/reporting/discovery-report";
import { buildSequencingReport } from "../migration/planning/dependency-map";
import { custodyStatusReport } from "../core/providers/custody-status";

function argValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

async function snapshotForPosture(
  estate: string,
  riskPosture: RiskPosture,
) {
  const discovery = await discoverCryptoEstate(estate, { deep: true });
  const encrypted = await assessEncryptedData(estate);
  const certs = await inventoryCertificates(estate);
  const tls = await assessTlsConfigs(estate);
  const ssh = await assessSshConfigs(estate);
  const assessment = assessDiscovery(
    discovery,
    await loadRiskWeights(),
    encrypted,
    { riskPosture },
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
    includeCustody: true,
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
  return {
    productVersion: "0.1.0" as const,
    estate,
    riskPosture: assessment.riskPosture,
    postureBanner: assessment.postureBanner,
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
    purePqEndState: sequencing.purePqEndState,
    hybridRole: sequencing.hybridRole,
    classicalDependencyCount: sequencing.plan.classicalDependencies.length,
    rsaUrgency: {
      title: assessment.rsaUrgency.title,
      inventory: assessment.rsaUrgency.inventory,
      topAssetCount: assessment.rsaUrgency.topAssets.length,
      first72HourActions: assessment.rsaUrgency.first72HourActions,
    },
    historicalPlaybook: {
      title: bundle.historicalPlaybook.title,
      honesty: bundle.historicalPlaybook.honesty,
      checklistCount: bundle.historicalPlaybook.checklist.length,
      classifiedFindingCount: bundle.historicalPlaybook.classifiedFindings.length,
    },
    custody: custodyStatusReport(),
    sequencingWaves: sequencing.waves.map((w) => ({
      wave: w.wave,
      id: w.id,
      title: w.title,
      rationale: w.rationale,
      nodeCount: w.nodeIds.length,
      autoReplaceCerts: w.autoReplaceCerts ?? false,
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
}

async function main() {
  const args = process.argv.slice(2);
  const positional = args.filter(
    (a, i) => !a.startsWith("--") && args[i - 1] !== "--posture",
  );
  const estate = path.resolve(
    positional[0] || path.join(__dirname, "../examples/enterprise-estate"),
  );
  const primaryPosture = parseRiskPosture(argValue(args, "--posture") || "elevated");
  const baseline = await snapshotForPosture(estate, "baseline");
  const primary = await snapshotForPosture(estate, primaryPosture);

  const snapshot = {
    productVersion: "0.1.0" as const,
    phase: "Enterprise Pilot Readiness",
    assessedAt: new Date().toISOString(),
    estate,
    /** Design-partner default demo posture after RSA urgency Waves 1–4. */
    primaryPosture,
    baseline,
    elevatedOrEmergency: primary,
    comparison: {
      baselineOrgScore: baseline.organizationScore,
      primaryOrgScore: primary.organizationScore,
      baselineWaves: baseline.sequencingWaves.length,
      primaryWaves: primary.sequencingWaves.length,
      purePqEndState: primary.purePqEndState,
      classicalDependencyCount: primary.classicalDependencyCount,
    },
  };

  const out = path.join(
    __dirname,
    "../docs/evidence/pilot-acceptance-snapshot.json",
  );
  writeFileSync(out, JSON.stringify(snapshot, null, 2));
  console.log(
    JSON.stringify(
      {
        productVersion: snapshot.productVersion,
        primaryPosture: snapshot.primaryPosture,
        comparison: snapshot.comparison,
        evidence: "docs/evidence/pilot-acceptance-snapshot.json",
      },
      null,
      2,
    ),
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

/**
 * CRI-PQM enterprise estate assessment — SoT after CRI-TRANSFORM-01-B77 leaf
 * extract (TX-P5-PQM third isolatable heavy-dep reversible leaf).
 *
 * Extracted from `migration/estate/assess-enterprise.ts` (compatibility
 * re-export retained at old path). Lab/representative estate coherence
 * assessment only — not a production cutover grant; does not authorize
 * production migrate / key rotation or invent ACCEPTED_RISK owners.
 * Deferred discovery SoT remains under `migration/discovery/`. Holds unchanged.
 */

import path from "node:path";
import { existsSync, readFileSync } from "node:fs";
import { discoverCryptoEstate } from "../../migration/discovery";
import { assessEncryptedData } from "../../migration/discovery/encrypted-data";
import {
  assessDiscovery,
  loadRiskWeights,
  type RiskPosture,
  type RsaUrgencyBriefing,
} from "./assessment";
import { assessMaturity } from "../../engines/risk/maturity";
import {
  buildFoundationReportBundle,
  renderFoundationReport,
} from "../../core/reporting/discovery-report";
import { buildSequencingReport } from "./dependency-map";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";
import { assessSshConfigs } from "../../infrastructure/ssh/assess";
import { pkcs11CapabilityMatrix, softhsmAvailable } from "../../core/providers/pkcs11-softhsm";
import {
  beginAuditCorrelation,
  auditEvent,
  exportAuditBundle,
} from "../../core/audit/log";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";

export interface EnterpriseEstateAssessment {
  productVersion: "0.1.0";
  estatePath: string;
  coherent: boolean;
  failures: string[];
  coverage: {
    rsa2048: boolean;
    rsa3072: boolean;
    rsa4096: boolean;
    ecc: boolean;
    multipleCas: boolean;
    tls12: boolean;
    tls13: boolean;
    ssh: boolean;
    expiredOrMalformed: boolean;
    historicalEnvelopes: boolean;
    pkcs11SoftHsm: boolean;
    mixedDependencies: boolean;
  };
  discoveryTotal: number;
  organizationScore: number;
  maturityLevel: number;
  riskPosture: RiskPosture;
  postureBanner: string;
  rsaUrgency: RsaUrgencyBriefing;
  purePqEndState: string;
  classicalDependencyCount: number;
  historicalPlaybookTitle: string;
  custodyHardwareBacked: false;
  encryptedEnvelopeCandidates: number;
  certificateCount: number;
  sequencingWaves: number;
  auditCorrelationId: string;
  reportJson: string;
  executiveSummary: string[];
}

export interface EnterpriseEstateAssessOptions {
  riskPosture?: RiskPosture;
}

function textHas(root: string, rel: string, needle: RegExp): boolean {
  const p = path.join(root, rel);
  if (!existsSync(p)) return false;
  return needle.test(readFileSync(p, "utf8"));
}

/**
 * Full coherent assessment of a representative enterprise estate.
 */
export async function assessEnterpriseEstate(
  estatePath: string,
  options: EnterpriseEstateAssessOptions = {},
): Promise<EnterpriseEstateAssessment> {
  const abs = path.resolve(estatePath);
  const failures: string[] = [];
  const correlationId = beginAuditCorrelation();
  const riskPosture: RiskPosture = options.riskPosture ?? "baseline";

  auditEvent({
    action: "estate.assess.start",
    dryRun: true,
    authorized: false,
    actor: "estate-assessor",
    detail: `Assessing enterprise estate ${abs} posture=${riskPosture}`,
  });

  const discovery = await discoverCryptoEstate(abs, { deep: true });
  const encrypted = await assessEncryptedData(abs);
  const weights = await loadRiskWeights();
  const assessment = assessDiscovery(discovery, weights, encrypted, {
    riskPosture,
  });
  const maturity = assessMaturity({
    discovery,
    assessment,
    hasMigrationPlan: true,
    hasPqcRoundTripProof: true,
    activePhase: "rsa-legacy",
  });
  const certificates = await inventoryCertificates(abs);
  const tls = await assessTlsConfigs(abs);
  const ssh = await assessSshConfigs(abs);
  const sequencing = buildSequencingReport({
    discovery,
    assessment,
    certificates,
    tls,
    encrypted,
    includeCustody: true,
  });
  const bundle = buildFoundationReportBundle({
    discovery,
    assessment,
    maturity,
  });

  const soft = softhsmAvailable();
  const pkcs11 = pkcs11CapabilityMatrix();

  const coverage = {
    rsa2048:
      certificates.certificates.some(
        (c) => c.keySize === 2048 || /RSA-2048/i.test(c.publicKeyAlgorithm ?? ""),
      ) || textHas(abs, "certs/leaf-rsa-2048-payment.crt", /BEGIN CERTIFICATE/),
    rsa3072:
      certificates.certificates.some((c) => c.keySize === 3072) ||
      existsSync(path.join(abs, "certs/leaf-rsa-3072-api.crt")),
    rsa4096:
      certificates.certificates.some((c) => c.keySize === 4096) ||
      existsSync(path.join(abs, "certs/leaf-rsa-4096-codesign.crt")),
    ecc:
      existsSync(path.join(abs, "certs/leaf-ecc-p256-vpn.crt")) &&
      existsSync(path.join(abs, "certs/leaf-ecc-p384-iot.crt")),
    multipleCas:
      existsSync(path.join(abs, "ca/corp-root-a.crt")) &&
      existsSync(path.join(abs, "ca/corp-root-b.crt")) &&
      existsSync(path.join(abs, "ca/intermediate-a.crt")),
    tls12: textHas(abs, "tls/nginx-tls12.conf", /TLSv1\.2/),
    tls13: textHas(abs, "tls/nginx-tls13.conf", /TLSv1\.3/),
    ssh: ssh.summary.total >= 1,
    expiredOrMalformed:
      existsSync(path.join(abs, "certs/expired-rsa-2048.crt")) &&
      existsSync(path.join(abs, "bad/malformed.crt")),
    historicalEnvelopes:
      encrypted.summary.envelopeCandidates >= 1 ||
      existsSync(path.join(abs, "historical/archive-2019-customer-pii.json")),
    pkcs11SoftHsm:
      existsSync(path.join(abs, "hsm/pkcs11-softhsm.md")) &&
      pkcs11.hardwareBacked === false &&
      (soft.available || pkcs11.algorithms["ML-KEM"] === "unsupported-by-softhsm"),
    mixedDependencies: discovery.summary.total >= 8,
  };

  for (const [k, v] of Object.entries(coverage)) {
    if (!v) failures.push(`coverage missing: ${k}`);
  }
  if (!discovery.readOnly) failures.push("discovery not read-only");
  if (discovery.summary.total < 5) failures.push("discovery too thin");
  if (assessment.organizationScore <= 0) failures.push("assessment unscored");
  if (sequencing.waves.length < 1) failures.push("no sequencing waves");

  const exportDir = mkdtempSync(path.join(tmpdir(), "pqc-estate-audit-"));
  exportAuditBundle(exportDir);

  auditEvent({
    action: "estate.assess.complete",
    dryRun: true,
    authorized: false,
    actor: "estate-assessor",
    detail: `coherent=${failures.length === 0} assets=${discovery.summary.total}`,
    meta: {
      organizationScore: assessment.organizationScore,
      maturityLevel: maturity.level,
      waves: sequencing.waves.length,
    },
  });

  return {
    productVersion: "0.1.0",
    estatePath: abs,
    coherent: failures.length === 0,
    failures,
    coverage,
    discoveryTotal: discovery.summary.total,
    organizationScore: assessment.organizationScore,
    maturityLevel: maturity.level,
    riskPosture: assessment.riskPosture,
    postureBanner: assessment.postureBanner,
    rsaUrgency: assessment.rsaUrgency,
    purePqEndState: sequencing.purePqEndState,
    classicalDependencyCount: sequencing.plan.classicalDependencies.length,
    historicalPlaybookTitle:
      sequencing.plan.historicalPlaybook?.title ??
      "Break glass while keys still work",
    custodyHardwareBacked: false,
    encryptedEnvelopeCandidates: encrypted.summary.envelopeCandidates,
    certificateCount: certificates.certificates.length,
    sequencingWaves: sequencing.waves.length,
    auditCorrelationId: correlationId,
    reportJson: renderFoundationReport(bundle, "json"),
    executiveSummary: sequencing.executiveSummary,
  };
}

import path from "node:path";
import { discoverCryptoEstate } from "../../migration/discovery";
import { assessDiscovery, loadRiskWeights } from "../../migration/assessment";
import { assessMaturity } from "../../engines/risk/maturity";
import {
  auditEvent,
  beginAuditCorrelation,
  exportAuditBundle,
  getAuditByCorrelation,
  type AuditEvent,
} from "./log";

export interface OperationalAuditPack {
  productVersion: "0.1.0";
  correlationId: string;
  rootPath: string;
  discovery: {
    total: number;
    highPriority: number;
    readOnly: boolean;
  };
  assessment: {
    organizationScore: number;
    maturityLevel: number;
  };
  events: AuditEvent[];
  exportDir?: string;
  exportDigest?: string;
  traceable: boolean;
}

/**
 * Run discovery + assessment with a single correlation id and optional export.
 * Evidence is traceable: every event shares correlationId; no secrets logged.
 */
export async function buildOperationalAuditPack(options: {
  rootPath: string;
  actor?: string;
  exportDir?: string;
}): Promise<OperationalAuditPack> {
  const correlationId = beginAuditCorrelation();
  const abs = path.resolve(options.rootPath);
  const actor = options.actor ?? "pilot-operator";

  auditEvent({
    action: "discover.start",
    dryRun: true,
    authorized: false,
    actor,
    detail: `Discovery start on ${abs}`,
    meta: { deep: true },
  });

  const discovery = await discoverCryptoEstate(abs, { deep: true });
  auditEvent({
    action: "discover.complete",
    dryRun: true,
    authorized: false,
    actor,
    detail: `Discovered ${discovery.summary.total} assets`,
    meta: {
      total: discovery.summary.total,
      highPriority: discovery.summary.highPriority,
      readOnly: discovery.readOnly,
    },
  });

  const weights = await loadRiskWeights();
  const assessment = assessDiscovery(discovery, weights);
  const maturity = assessMaturity({
    discovery,
    assessment,
    hasMigrationPlan: true,
    hasPqcRoundTripProof: false,
    activePhase: "rsa-legacy",
  });

  auditEvent({
    action: "assess.complete",
    dryRun: true,
    authorized: false,
    actor,
    detail: `Assessment orgScore=${assessment.organizationScore} maturity=${maturity.level}`,
    meta: {
      organizationScore: assessment.organizationScore,
      maturityLevel: maturity.level,
    },
  });

  const events = getAuditByCorrelation(correlationId);
  const leak = events.some((e) =>
    /BEGIN .*PRIVATE|secretKey|sharedSecret|pin=/i.test(JSON.stringify(e)),
  );
  if (leak) {
    throw new Error("Operational audit pack leaked secrets");
  }

  let exportDigest: string | undefined;
  let exportDir: string | undefined;
  if (options.exportDir) {
    const exported = exportAuditBundle(options.exportDir);
    exportDir = exported.dir;
    exportDigest = exported.digestSha256;
    auditEvent({
      action: "audit.export",
      dryRun: true,
      authorized: false,
      actor,
      detail: `Exported audit bundle digest=${exportDigest.slice(0, 12)}…`,
      meta: { eventCount: exported.eventCount },
    });
  }

  return {
    productVersion: "0.1.0",
    correlationId,
    rootPath: abs,
    discovery: {
      total: discovery.summary.total,
      highPriority: discovery.summary.highPriority,
      readOnly: discovery.readOnly,
    },
    assessment: {
      organizationScore: assessment.organizationScore,
      maturityLevel: maturity.level,
    },
    events: getAuditByCorrelation(correlationId),
    exportDir,
    exportDigest,
    traceable: events.every((e) => e.correlationId === correlationId),
  };
}

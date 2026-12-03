/**
 * CRI-PQM dependency map / sequencing — SoT after
 * CRI-TRANSFORM-01-B47 leaf extract (TX-P5-PQM fifth reversible leaf).
 *
 * Extracted from `migration/planning/dependency-map.ts` (compatibility
 * re-export retained at old path). Sequencing / dependency-map reports only —
 * hybrid is transition-only; cert/TLS assessment never auto-replaces production
 * certificates; urgency rewrap does not un-leak past harvests. Planning ≠
 * execution ≠ cutover. Holds unchanged.
 */

import type { AssessmentReport } from "./assessment";
import type { DiscoveryReport } from "../../migration/discovery";
import type { EncryptedDataReport } from "../../migration/discovery/encrypted-data";
import type { CertificateInventoryReport } from "../../infrastructure/certificates/inventory";
import type { TlsAssessmentReport } from "../../infrastructure/tls/assess";
import { planFromAssessment, type MigrationPlan } from "./planning";
import {
  PURE_PQ_CUTOVER_WAVES,
  purePqEndStateSummary,
} from "./destination-profile";
import type { CustodyStatusReport } from "../../core/providers/custody-status";
import { custodyStatusReport } from "../../core/providers/custody-status";

export interface DependencyNode {
  id: string;
  kind: "crypto" | "certificate" | "tls" | "encrypted-data";
  label: string;
  system: string;
  priority: number;
}

export interface DependencyEdge {
  from: string;
  to: string;
  relation: "protects" | "terminates" | "stores" | "depends-on";
}

export interface DependencyMap {
  nodes: DependencyNode[];
  edges: DependencyEdge[];
}

export interface SequencingReport {
  createdAt: string;
  map: DependencyMap;
  plan: MigrationPlan;
  /** Pure-PQ destination end state (Wave 2). */
  purePqEndState: string;
  hybridRole: "transition-only";
  waves: Array<{
    wave: number;
    id?: string;
    title: string;
    nodeIds: string[];
    rationale: string;
    autoReplaceCerts?: false;
  }>;
  executiveSummary: string[];
  custody?: CustodyStatusReport;
}

function systemOf(pathStr: string): string {
  const parts = pathStr.split(/[/\\]/);
  return parts.length >= 2 ? parts[parts.length - 2] : "unknown";
}

export function buildDependencyMap(input: {
  discovery: DiscoveryReport;
  assessment: AssessmentReport;
  certificates?: CertificateInventoryReport;
  tls?: TlsAssessmentReport;
  encrypted?: EncryptedDataReport;
}): DependencyMap {
  const nodes: DependencyNode[] = [];
  const edges: DependencyEdge[] = [];
  const scoreById = new Map(
    input.assessment.assets.map((a) => [a.dependencyId, a.score]),
  );

  for (const dep of input.discovery.dependencies) {
    nodes.push({
      id: `crypto:${dep.id}`,
      kind: "crypto",
      label: `${dep.algorithm} (${dep.purpose})`,
      system: dep.system,
      priority: scoreById.get(dep.id) ?? dep.migrationPriority,
    });
  }

  for (const cert of input.certificates?.certificates ?? []) {
    const id = `cert:${cert.id}`;
    nodes.push({
      id,
      kind: "certificate",
      label: `${cert.publicKeyAlgorithm} · ${cert.subject}`,
      system: systemOf(cert.sourcePath),
      priority: cert.daysUntilExpiry <= 90 ? 80 : 50,
    });
    for (const dep of input.discovery.dependencies) {
      if (dep.sourcePath === cert.sourcePath || dep.purpose === "certificate-auth") {
        edges.push({
          from: id,
          to: `crypto:${dep.id}`,
          relation: "depends-on",
        });
      }
    }
  }

  for (const [i, finding] of (input.tls?.findings ?? []).entries()) {
    const id = `tls:${i}:${finding.system}`;
    nodes.push({
      id,
      kind: "tls",
      label: `TLS ${finding.protocols.join("/")}`,
      system: finding.system,
      priority: finding.classicalOnlyTermination ? 70 : 40,
    });
    for (const dep of input.discovery.dependencies) {
      if (dep.purpose === "tls" || dep.system === finding.system) {
        edges.push({
          from: id,
          to: `crypto:${dep.id}`,
          relation: "terminates",
        });
      }
    }
  }

  for (const asset of input.encrypted?.assets ?? []) {
    const id = `data:${asset.id}`;
    nodes.push({
      id,
      kind: "encrypted-data",
      label: `${asset.pattern} · ${asset.hndlRisk} HNDL`,
      system: systemOf(asset.sourcePath),
      priority:
        asset.hndlRisk === "critical"
          ? 95
          : asset.hndlRisk === "high"
            ? 85
            : 55,
    });
    for (const dep of input.discovery.dependencies) {
      if (
        dep.sourcePath === asset.sourcePath ||
        dep.purpose === "key-transport" ||
        dep.purpose === "data-encryption"
      ) {
        edges.push({
          from: `crypto:${dep.id}`,
          to: id,
          relation: "protects",
        });
      }
    }
  }

  return { nodes, edges };
}

export function buildSequencingReport(input: {
  discovery: DiscoveryReport;
  assessment: AssessmentReport;
  certificates?: CertificateInventoryReport;
  tls?: TlsAssessmentReport;
  encrypted?: EncryptedDataReport;
  includeCustody?: boolean;
}): SequencingReport {
  const map = buildDependencyMap(input);
  const plan = planFromAssessment(input.discovery, input.assessment, {
    riskPosture: input.assessment.riskPosture,
  });
  const ranked = [...map.nodes].sort((a, b) => b.priority - a.priority);

  const wrapNodes = ranked
    .filter(
      (n) =>
        n.kind === "encrypted-data" ||
        /backup|wrap|key-transport|database|historical|archive/i.test(n.label) ||
        n.priority >= 80,
    )
    .slice(0, 12)
    .map((n) => n.id);

  const signNodes = ranked
    .filter((n) =>
      /signature|code-signing|api-authentication|certificate-auth/i.test(n.label),
    )
    .slice(0, 12)
    .map((n) => n.id);

  const cryptoNodes = ranked
    .filter((n) => n.kind === "crypto")
    .slice(0, 12)
    .map((n) => n.id);

  const certTlsNodes = ranked
    .filter((n) => n.kind === "certificate" || n.kind === "tls")
    .map((n) => n.id);

  const waves = PURE_PQ_CUTOVER_WAVES.map((w, index) => {
    const nodeIds =
      w.id === "A"
        ? wrapNodes
        : w.id === "B"
          ? signNodes.length > 0
            ? signNodes
            : cryptoNodes
          : w.id === "C"
            ? cryptoNodes
            : certTlsNodes;
    return {
      wave: index + 1,
      id: w.id,
      title: `Wave ${w.id}: ${w.title}`,
      nodeIds,
      rationale: w.summary,
      autoReplaceCerts: false as const,
    };
  });

  const endState = purePqEndStateSummary();

  return {
    createdAt: new Date().toISOString(),
    map,
    plan,
    purePqEndState: endState,
    hybridRole: "transition-only",
    waves,
    executiveSummary: [
      `${map.nodes.length} nodes / ${map.edges.length} edges in dependency map`,
      `Organization risk score ${input.assessment.organizationScore} (not a security guarantee)`,
      `Risk posture: ${input.assessment.riskPosture} (operator-selected)`,
      `Pure-PQ destination: ${endState}`,
      `${plan.classicalDependencies.length} classical-dependent asset(s) remain`,
      `Recommended bridge phase: ${plan.recommendedPhase} (hybrid is transition-only)`,
      ...(input.encrypted
        ? [
            `${input.encrypted.summary.highHndl} encrypted-data assets with high/critical HNDL risk`,
          ]
        : []),
      ...(input.tls
        ? [`${input.tls.summary.classicalOnly} classical-only TLS terminations detected`]
        : []),
      "Cert/TLS: assessment + sequencing only — never auto-replace production certificates.",
      "Urgency rewrap reduces future exposure; it does not un-leak past harvests.",
    ],
    custody:
      input.includeCustody === false ? undefined : custodyStatusReport(),
  };
}

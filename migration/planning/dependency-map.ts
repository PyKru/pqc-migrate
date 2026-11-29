import type { AssessmentReport } from "../assessment";
import type { DiscoveryReport } from "../discovery";
import type { EncryptedDataReport } from "../discovery/encrypted-data";
import type { CertificateInventoryReport } from "../../infrastructure/certificates/inventory";
import type { TlsAssessmentReport } from "../../infrastructure/tls/assess";
import { planFromAssessment, type MigrationPlan } from "./index";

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
  waves: Array<{
    wave: number;
    title: string;
    nodeIds: string[];
    rationale: string;
  }>;
  executiveSummary: string[];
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
}): SequencingReport {
  const map = buildDependencyMap(input);
  const plan = planFromAssessment(input.discovery, input.assessment);
  const ranked = [...map.nodes].sort((a, b) => b.priority - a.priority);

  const waves = [
    {
      wave: 1,
      title: "Discover & protect long-lived data",
      nodeIds: ranked
        .filter((n) => n.kind === "encrypted-data" || n.priority >= 80)
        .slice(0, 12)
        .map((n) => n.id),
      rationale:
        "Prioritize harvest-now-decrypt-later exposure and high-score RSA dependencies.",
    },
    {
      wave: 2,
      title: "Pilot hybrid-dual on terminating TLS / API paths",
      nodeIds: ranked
        .filter((n) => n.kind === "tls" || n.kind === "crypto")
        .slice(0, 12)
        .map((n) => n.id),
      rationale:
        "Enable hybrid envelopes and dual signatures where clients can be piloted safely.",
    },
    {
      wave: 3,
      title: "Certificate path assessment (non-forced)",
      nodeIds: ranked.filter((n) => n.kind === "certificate").map((n) => n.id),
      rationale:
        "Assess CA/client PQ readiness; do not force unsupported certificates into production chains.",
    },
  ];

  return {
    createdAt: new Date().toISOString(),
    map,
    plan,
    waves,
    executiveSummary: [
      `${map.nodes.length} nodes / ${map.edges.length} edges in dependency map`,
      `Organization risk score ${input.assessment.organizationScore} (not a security guarantee)`,
      `Recommended phase: ${plan.recommendedPhase}`,
      ...(input.encrypted
        ? [
            `${input.encrypted.summary.highHndl} encrypted-data assets with high/critical HNDL risk`,
          ]
        : []),
      ...(input.tls
        ? [`${input.tls.summary.classicalOnly} classical-only TLS terminations detected`]
        : []),
    ],
  };
}

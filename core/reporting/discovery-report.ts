import type { DiscoveryReport } from "../../migration/discovery";
import type { AssessmentReport } from "../../migration/assessment";
import type { MaturityAssessment } from "../../engines/risk/maturity";
import { assetsToCsv, tableHtml, toHtmlReport, toYaml } from "./formats";
import {
  buildRecommendation,
  type MigrationRecommendation,
} from "./recommendations";

export interface FoundationReportBundle {
  product: "PQC Migrate";
  release: "0.1.0";
  question: string;
  generatedAt: string;
  localOnly: true;
  discovery: DiscoveryReport;
  assessment: AssessmentReport;
  maturity: MaturityAssessment;
  recommendations: MigrationRecommendation[];
}

export function buildFoundationReportBundle(options: {
  discovery: DiscoveryReport;
  assessment: AssessmentReport;
  maturity: MaturityAssessment;
}): FoundationReportBundle {
  const byId = new Map(
    options.discovery.dependencies.map((d) => [d.id, d] as const),
  );
  const recommendations = options.assessment.assets.map((a) =>
    buildRecommendation(byId.get(a.dependencyId), a, a.category),
  );

  return {
    product: "PQC Migrate",
    release: "0.1.0",
    question:
      "Where does my organization depend on quantum-vulnerable cryptography, and what should we migrate first?",
    generatedAt: new Date().toISOString(),
    localOnly: true,
    discovery: options.discovery,
    assessment: options.assessment,
    maturity: options.maturity,
    recommendations,
  };
}

export function renderFoundationReport(
  bundle: FoundationReportBundle,
  format: "json" | "yaml" | "html" | "csv",
): string {
  if (format === "json") return JSON.stringify(bundle, null, 2);
  if (format === "yaml") return toYaml(bundle);
  if (format === "csv") {
    return assetsToCsv(
      bundle.recommendations.map((r) => ({
        priority: r.priority,
        category: r.riskCategory,
        algorithm: r.algorithm,
        purpose: r.purpose,
        score: r.riskScore,
        path: r.path,
        approach: r.recommendedApproach,
        standards: r.relevantStandards.join("; "),
      })),
    );
  }

  const dist = bundle.assessment.categoryDistribution;
  const sizeRows = [
    ["RSA assets", String(bundle.discovery.summary.rsaCount)],
    ["ECC signals", String(bundle.discovery.summary.eccCount)],
    ["TLS hints", String(bundle.discovery.summary.tlsHints)],
    ["High priority", String(bundle.discovery.summary.highPriority)],
    ["Critical risks", String(dist.critical)],
    ["High risks", String(dist.high)],
    ["Medium risks", String(dist.medium)],
  ];
  const mature = bundle.maturity;
  return toHtmlReport({
    title: "PQC Migrate — Discovery & Assessment",
    subtitle: `${bundle.question} · Maturity Level ${mature.level} (${mature.label}) · Local report`,
    sections: [
      {
        heading: "Executive summary",
        html: `${tableHtml(["Metric", "Value"], sizeRows)}
          <p class="meta">Org risk score: <span class="pill">${bundle.assessment.organizationScore}</span>
          · Quantum-readiness index: <span class="pill">${bundle.assessment.quantumReadiness}</span>
          (not a security guarantee)</p>
          <p class="meta">${escape(bundle.assessment.disclaimer)}</p>
          <p class="meta">Generated locally — inventory was not uploaded to an external service.</p>`,
      },
      {
        heading: `Maturity — Level ${mature.level} ${mature.label}`,
        html: `<p>${escape(mature.disclaimer)}</p>
          <h3>Why this level</h3><ul>${mature.why.map((w) => `<li>${escape(w)}</li>`).join("")}</ul>
          <h3>Gaps</h3><ul>${mature.gaps.map((g) => `<li>${escape(g)}</li>`).join("") || "<li>None recorded</li>"}</ul>
          <h3>Next actions</h3><ul>${mature.nextActions.map((a) => `<li><code>${escape(a)}</code></li>`).join("") || "<li>Continue monitoring</li>"}</ul>
          <h3>Blocking systems</h3><ul>${mature.blockingSystems.map((b) => `<li>${escape(b)}</li>`).join("") || "<li>None above threshold</li>"}</ul>`,
      },
      {
        heading: "Technical inventory (sample)",
        html: tableHtml(
          ["Algorithm", "Purpose", "Confidence", "Path"],
          bundle.discovery.dependencies.slice(0, 30).map((d) => [
            d.algorithm,
            d.purpose,
            d.confidence,
            d.sourcePath,
          ]),
        ),
      },
      {
        heading: "Migration recommendations (priority order)",
        html: tableHtml(
          ["Priority", "Category", "Algorithm", "Purpose", "Score", "Approach"],
          bundle.recommendations.slice(0, 40).map((r) => [
            String(r.priority),
            r.riskCategory,
            r.algorithm,
            r.purpose,
            String(r.riskScore),
            r.recommendedApproach,
          ]),
        ),
      },
    ],
  });
}

function escape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

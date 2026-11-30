import type { DiscoveryReport } from "../../migration/discovery";
import type { AssessmentReport } from "../../migration/assessment";
import type { MaturityAssessment } from "../../engines/risk/maturity";
import { assetsToCsv, tableHtml, toHtmlReport, toYaml } from "./formats";

export interface FoundationReportBundle {
  product: "PQC Migrate";
  release: "0.1.0";
  question: string;
  generatedAt: string;
  discovery: DiscoveryReport;
  assessment: AssessmentReport;
  maturity: MaturityAssessment;
  recommendations: Array<{
    dependencyId: string;
    algorithm: string;
    purpose: string;
    path: string;
    riskScore: number;
    currentConfiguration: string;
    riskExplanation: string;
    recommendedApproach: string;
    compatibilityNotes: string;
    prerequisites: string;
    validationRequirements: string;
    priority: number;
  }>;
}

export function buildFoundationReportBundle(options: {
  discovery: DiscoveryReport;
  assessment: AssessmentReport;
  maturity: MaturityAssessment;
}): FoundationReportBundle {
  const byId = new Map(
    options.discovery.dependencies.map((d) => [d.id, d] as const),
  );
  const recommendations = options.assessment.assets.map((a) => {
    const dep = byId.get(a.dependencyId);
    const purpose = dep?.purpose ?? "unknown";
    let approach = "Assess hybrid dual-envelope or protocol-specific PQC path.";
    if (purpose === "certificate-auth" || purpose === "tls") {
      approach =
        "Inventory CA/client support; renew classical first; pilot hybrid cert binding — never auto-replace certs.";
    } else if (purpose === "digital-signature") {
      approach = "Plan dual-sign (RSA-PSS + ML-DSA) before pq-only signatures.";
    } else if (purpose === "key-transport") {
      approach = "Introduce ML-KEM alongside RSA-OAEP; retain RSA unwrap until clients migrate.";
    }
    return {
      dependencyId: a.dependencyId,
      algorithm: dep?.algorithm ?? "unknown",
      purpose,
      path: dep?.sourcePath ?? "",
      riskScore: a.score,
      currentConfiguration: `${dep?.algorithm ?? "?"} for ${purpose}`,
      riskExplanation: a.rationale.join(" "),
      recommendedApproach: approach,
      compatibilityNotes: dep?.compatibilityNotes ?? "",
      prerequisites: "Inventory owners; confirm no private-key extraction needed for discovery.",
      validationRequirements:
        "Round-trip encrypt/decrypt; RSA-path and PQ-path proofs; non-destructive dry-run first.",
      priority: a.recommendedSequence,
    };
  });

  return {
    product: "PQC Migrate",
    release: "0.1.0",
    question:
      "Where does my organization depend on quantum-vulnerable cryptography, and what should we migrate first?",
    generatedAt: new Date().toISOString(),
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
        algorithm: r.algorithm,
        purpose: r.purpose,
        score: r.riskScore,
        path: r.path,
        approach: r.recommendedApproach,
      })),
    );
  }

  const rsaCount = bundle.discovery.summary.rsaCount;
  const sizeRows = [["RSA assets", String(rsaCount)], ["ECC signals", String(bundle.discovery.summary.eccCount)], ["TLS hints", String(bundle.discovery.summary.tlsHints)], ["High priority", String(bundle.discovery.summary.highPriority)]];
  const mature = bundle.maturity;
  return toHtmlReport({
    title: "PQC Migrate — Discovery & Assessment",
    subtitle: `${bundle.question} · Maturity Level ${mature.level} (${mature.label})`,
    sections: [
      {
        heading: "Exposure summary",
        html: `${tableHtml(["Metric", "Value"], sizeRows)}
          <p class="meta">Org risk score: <span class="pill">${bundle.assessment.organizationScore}</span>
          · Quantum-readiness index: <span class="pill">${bundle.assessment.quantumReadiness}</span>
          (not a security guarantee)</p>
          <p class="meta">${escape(bundle.assessment.disclaimer)}</p>`,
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
        heading: "Migration recommendations (priority order)",
        html: tableHtml(
          ["Priority", "Algorithm", "Purpose", "Score", "Path", "Approach"],
          bundle.recommendations.slice(0, 40).map((r) => [
            String(r.priority),
            r.algorithm,
            r.purpose,
            String(r.riskScore),
            r.path,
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

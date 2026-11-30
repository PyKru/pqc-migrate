import type { DiscoveryReport } from "../../migration/discovery";
import type { AssessmentReport } from "../../migration/assessment";
import type { MaturityAssessment } from "../../engines/risk/maturity";
import { assetsToCsv, tableHtml, toHtmlReport, toYaml } from "./formats";
import {
  buildRecommendation,
  type MigrationRecommendation,
} from "./recommendations";
import {
  planFromAssessment,
  type MigrationPlan,
} from "../../migration/planning";
import type { HistoricalRsaPlaybook } from "../../migration/planning/historical-playbook";
import {
  custodyStatusReport,
  type CustodyStatusReport,
} from "../providers/custody-status";

export interface FoundationReportBundle {
  product: "PQC Migrate";
  release: "0.1.0";
  question: string;
  generatedAt: string;
  localOnly: true;
  /** Operator-selected; mirrored from assessment for report consumers. */
  riskPosture: AssessmentReport["riskPosture"];
  postureBanner: string;
  discovery: DiscoveryReport;
  assessment: AssessmentReport;
  maturity: MaturityAssessment;
  recommendations: MigrationRecommendation[];
  /** Wave 2 — pure-PQ destination + classical remainder. */
  migrationPlan: MigrationPlan;
  /** Wave 3 — break-glass / historical honesty appendix. */
  historicalPlaybook: HistoricalRsaPlaybook;
  /** Wave 4 — custody realism (SoftHSM fixture, no false hardware claims). */
  custody: CustodyStatusReport;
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
  const migrationPlan = planFromAssessment(
    options.discovery,
    options.assessment,
    { riskPosture: options.assessment.riskPosture },
  );

  return {
    product: "PQC Migrate",
    release: "0.1.0",
    question:
      "Where does my organization depend on quantum-vulnerable cryptography, and what should we migrate first?",
    generatedAt: new Date().toISOString(),
    localOnly: true,
    riskPosture: options.assessment.riskPosture,
    postureBanner: options.assessment.postureBanner,
    discovery: options.discovery,
    assessment: options.assessment,
    maturity: options.maturity,
    recommendations,
    migrationPlan,
    historicalPlaybook: migrationPlan.historicalPlaybook!,
    custody: custodyStatusReport(),
  };
}

export function renderFoundationReport(
  bundle: FoundationReportBundle,
  format: "json" | "yaml" | "html" | "csv",
): string {
  if (format === "json") return JSON.stringify(bundle, null, 2);
  if (format === "yaml") return toYaml(bundle);
  if (format === "csv") {
    const urgency = bundle.assessment.rsaUrgency;
    const header = assetsToCsv(
      bundle.recommendations.map((r) => ({
        riskPosture: bundle.riskPosture,
        postureOperatorSelected: "true",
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
    const bannerLine = `# postureBanner: ${bundle.postureBanner.replace(/\n/g, " ")}\n`;
    const briefingLine = `# rsaUrgency: ${urgency.title}; rsaTotal=${urgency.inventory.rsaTotal}; top=${urgency.topAssets.length}\n`;
    return bannerLine + briefingLine + header;
  }

  const dist = bundle.assessment.categoryDistribution;
  const urgency = bundle.assessment.rsaUrgency;
  const inv = urgency.inventory;
  const sizeRows = [
    ["Risk posture (operator-selected)", bundle.riskPosture],
    ["RSA assets", String(bundle.discovery.summary.rsaCount)],
    ["ECC signals", String(bundle.discovery.summary.eccCount)],
    ["TLS hints", String(bundle.discovery.summary.tlsHints)],
    ["High priority", String(bundle.discovery.summary.highPriority)],
    ["Critical risks", String(dist.critical)],
    ["High risks", String(dist.high)],
    ["Medium risks", String(dist.medium)],
  ];
  const inventoryRows = [
    ["RSA total", String(inv.rsaTotal)],
    ["RSA-1024", String(inv.rsa1024)],
    ["RSA-2048", String(inv.rsa2048)],
    ["Key-transport", String(inv.keyTransport)],
    ["Backup wrap", String(inv.backupWrap)],
    ["Database wrap", String(inv.databaseWrap)],
    ["Long-retention envelopes", String(inv.longRetentionEnvelopes)],
    ["Classical RSA TLS", String(inv.classicalTls)],
    ["RSA signature/auth", String(inv.signatureAuth)],
  ];
  const mature = bundle.maturity;
  return toHtmlReport({
    title: "PQC Migrate — Discovery & Assessment",
    subtitle: `${bundle.question} · Maturity Level ${mature.level} (${mature.label}) · Local report · Posture ${bundle.riskPosture}`,
    sections: [
      {
        heading: "Risk posture banner",
        html: `<p class="pill">${escape(bundle.riskPosture)}</p>
          <p><strong>Posture is operator-selected</strong> — not cryptographic proof of a classical RSA break.</p>
          <p class="meta">${escape(bundle.postureBanner)}</p>`,
      },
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
        heading: urgency.title,
        html: `<p class="meta">${escape(urgency.disclaimer)}</p>
          <h3>Inventory counts</h3>
          ${tableHtml(["Signal", "Count"], inventoryRows)}
          <h3>Top 10 prioritized assets</h3>
          ${tableHtml(
            ["Seq", "Algorithm", "Purpose", "Score", "Path"],
            urgency.topAssets.map((a) => [
              String(a.recommendedSequence),
              a.algorithm,
              a.purpose,
              String(a.score),
              a.path,
            ]),
          )}
          <h3>Recommended first 72-hour actions</h3>
          <ol>${urgency.first72HourActions.map((a) => `<li>${escape(a)}</li>`).join("")}</ol>`,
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
      {
        heading: "Pure-PQ destination (Wave 2)",
        html: `<p class="meta">${escape(bundle.migrationPlan.destinationProfile.disclaimer)}</p>
          <p>End state: <span class="pill">${escape(bundle.migrationPlan.purePqEndState)}</span>
          · Hybrid role: <span class="pill">${escape(bundle.migrationPlan.hybridRole)}</span></p>
          <h3>Cutover waves</h3>
          ${tableHtml(
            ["Wave", "Title", "Phase hint", "Summary"],
            bundle.migrationPlan.cutoverWaves.map((w) => [
              w.id,
              w.title,
              w.phaseHint,
              w.summary,
            ]),
          )}
          <h3>Classical-dependent assets remaining</h3>
          ${tableHtml(
            ["Algorithm", "Purpose", "Why classical", "Path"],
            bundle.migrationPlan.classicalDependencies.slice(0, 25).map((c) => [
              c.algorithm,
              c.purpose,
              c.whyClassical,
              c.path,
            ]),
          )}
          <p class="meta">SLH-DSA is evaluation-only for firmware/code-signing niches — not the default application signature.</p>`,
      },
      {
        heading: `Appendix — ${bundle.historicalPlaybook.title}`,
        html: `<p class="meta">${escape(bundle.historicalPlaybook.honesty)}</p>
          <h3>Break-glass checklist</h3>
          <ol>${bundle.historicalPlaybook.checklist.map((c) => `<li><strong>${escape(c.action)}</strong> — ${escape(c.why)}</li>`).join("")}</ol>
          <h3>Classified RSA findings (sample)</h3>
          ${tableHtml(
            ["Class", "Algorithm", "Purpose", "Guidance"],
            bundle.historicalPlaybook.classifiedFindings.slice(0, 20).map((f) => [
              f.classification,
              f.algorithm,
              f.purpose,
              f.guidance[0] ?? "",
            ]),
          )}
          <h3>Recovery</h3>
          <ul>${bundle.historicalPlaybook.recoveryNotes.map((n) => `<li>${escape(n)}</li>`).join("")}</ul>`,
      },
      {
        heading: "Custody realism (Wave 4)",
        html: `<p class="meta">${escape(bundle.custody.disclaimer)}</p>
          <p>SoftHSM role: <span class="pill">${escape(bundle.custody.softHsm.role)}</span>
          · hardwareBacked: <span class="pill">false</span>
          · hardware/cloud release: <span class="pill">${escape(bundle.custody.hardwareCloudRelease)}</span></p>
          <p>Prioritized adapter path: <code>${escape(bundle.custody.prioritizedAdapterPath.id)}</code> (${escape(bundle.custody.prioritizedAdapterPath.status)}) — ${escape(bundle.custody.prioritizedAdapterPath.rationale)}</p>
          <p>Cert/TLS: <strong>assessment and sequencing only</strong> — autoReplaceProductionCerts=false.</p>
          <p class="meta">${escape(bundle.custody.fipsPosture.note)}</p>`,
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

/**
 * CRI-Resilience readiness maturity model — SoT after
 * CRI-TRANSFORM-01-B67 leaf extract (TX-P7-RES first reversible leaf).
 *
 * Extracted from `engines/risk/maturity.ts` (compatibility re-export retained
 * at old path). Proposed readiness maturity bands only — never equate level
 * with guaranteed quantum security or NIST / product certification. Does not
 * reopen holds or authorize production cutover.
 */

import type { DiscoveryReport } from "../../migration/discovery";
import type { AssessmentReport } from "../../migration/assessment";
import type { MigrationPhase } from "../../core/policy-engine";

/**
 * Proposed readiness maturity bands — not NIST certification.
 * Never equate level with guaranteed quantum security.
 */
export type MaturityLevel = 0 | 1 | 2 | 3 | 4 | 5;

export const MATURITY_LABELS: Record<MaturityLevel, string> = {
  0: "Unknown",
  1: "Discovered",
  2: "Assessed",
  3: "Prepared",
  4: "Hybrid",
  5: "Migrated",
};

export interface MaturityAssessment {
  level: MaturityLevel;
  label: string;
  disclaimer: string;
  why: string[];
  gaps: string[];
  nextActions: string[];
  blockingSystems: string[];
  evidence: Record<string, boolean | number | string>;
}

export interface MaturityInput {
  discovery?: DiscoveryReport | null;
  assessment?: AssessmentReport | null;
  hasMigrationPlan?: boolean;
  hasPqcRoundTripProof?: boolean;
  activePhase?: MigrationPhase;
  legacyRetirementRecorded?: boolean;
}

export function assessMaturity(input: MaturityInput): MaturityAssessment {
  const deps = input.discovery?.dependencies ?? [];
  const discovered = deps.length > 0;
  const assessed = Boolean(input.assessment && input.assessment.assets.length > 0);
  const prepared =
    assessed &&
    Boolean(input.hasMigrationPlan) &&
    Boolean(input.hasPqcRoundTripProof);
  const hybrid =
    prepared &&
    (input.activePhase === "hybrid-dual" ||
      input.activePhase === "pq-primary" ||
      input.activePhase === "pq-only");
  const migrated =
    hybrid &&
    input.activePhase === "pq-only" &&
    Boolean(input.legacyRetirementRecorded);

  let level: MaturityLevel = 0;
  if (migrated) level = 5;
  else if (hybrid) level = 4;
  else if (prepared) level = 3;
  else if (assessed) level = 2;
  else if (discovered) level = 1;

  const why: string[] = [];
  const gaps: string[] = [];
  const nextActions: string[] = [];
  const blockingSystems: string[] = [];

  if (level === 0) {
    why.push("No complete cryptographic inventory was available for this assessment.");
    gaps.push("Run discovery against an authorized estate path.");
    nextActions.push("pqc-migrate discover --path <estate>");
  }
  if (level >= 1) {
    why.push(
      `Inventoried ${deps.length} cryptographic asset signal(s) under ${input.discovery?.rootPath ?? "estate"}.`,
    );
  } else {
    gaps.push("Discovery not completed.");
  }
  if (level >= 2) {
    why.push(
      `Risk assessment produced org score ${input.assessment!.organizationScore} with prioritized assets.`,
    );
  } else if (discovered) {
    gaps.push("Risk assessment not yet generated.");
    nextActions.push("pqc-migrate assess --path <estate>");
  }
  if (level >= 3) {
    why.push("Migration plan and PQC round-trip proof are available (Prepared).");
  } else if (assessed) {
    gaps.push("Migration plan and/or PQC proof not recorded.");
    nextActions.push("pqc-migrate plan --path <estate>");
    nextActions.push("pqc-migrate migration proof --phase hybrid-dual");
  }
  if (level >= 4) {
    why.push(`Active phase ${input.activePhase} demonstrates hybrid/PQC coexistence path.`);
  } else if (prepared) {
    gaps.push("Hybrid phase not yet active in controlled pilot.");
    nextActions.push("Pilot hybrid-dual envelopes with compatibility validation.");
  }
  if (level >= 5) {
    why.push("pq-only transition recorded with legacy retirement evidence.");
  } else if (hybrid) {
    gaps.push("Legacy retirement not recorded; pq-only cutover not complete.");
    nextActions.push(
      "Retire legacy only after validation; record retirement explicitly.",
    );
  }

  // Blocking systems: highest-risk RSA/TLS assets
  const top = [...(input.assessment?.assets ?? [])]
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);
  for (const a of top) {
    const dep = deps.find((d) => d.id === a.dependencyId);
    if (dep && a.score >= 60) {
      blockingSystems.push(
        `${dep.algorithm} @ ${dep.sourcePath} (score ${a.score}, ${dep.purpose})`,
      );
    }
  }

  return {
    level,
    label: MATURITY_LABELS[level],
    disclaimer:
      "PQC Migrate maturity levels are a proposed operational framework, not an official NIST certification or guarantee of quantum security.",
    why,
    gaps,
    nextActions: [...new Set(nextActions)],
    blockingSystems,
    evidence: {
      discoveredAssets: deps.length,
      assessedAssets: input.assessment?.assets.length ?? 0,
      organizationScore: input.assessment?.organizationScore ?? 0,
      hasMigrationPlan: Boolean(input.hasMigrationPlan),
      hasPqcRoundTripProof: Boolean(input.hasPqcRoundTripProof),
      activePhase: input.activePhase ?? "none",
      legacyRetirementRecorded: Boolean(input.legacyRetirementRecorded),
    },
  };
}

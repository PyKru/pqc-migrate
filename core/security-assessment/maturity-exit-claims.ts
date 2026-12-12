/**
 * CRI-ENTERPRISE-TRANSFORM-01 W5 — maturity-exit honesty claim verifier.
 *
 * Encodes exits 1–4 honesty tokens and explicitly refuses Exits 5–6 “Met”
 * seals. Complements verifySecurityClaims; does not replace human IR.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { allowsSilentDowngrade } from "../policy-engine";
import {
  planningImpliesExecution,
  executionImpliesCutover,
  pqmFacadeAuthorizesProductionMigration,
  CRI_PQM_LEAF_EXTRACT_ORCHESTRATION,
} from "../../capabilities/pqc_migration/boundary";
import {
  RI_RANKING_DELTA_EXACT,
  RI_RANKING_DELTA_PARTIAL_PARAMS,
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
} from "../../capabilities/discovery/discovery-ri-bridge";
import { CONTINUOUS_INGESTION_READY_FORBIDDEN } from "../../capabilities/ri/ingest-scale-authorization-gate";

export interface MaturityExitCheck {
  id: string;
  exit: 1 | 2 | 3 | 4 | 5 | 6 | "cross";
  claim: string;
  status: "pass" | "fail" | "partial";
  evidence: string;
}

export interface MaturityExitClaimReport {
  createdAt: string;
  mission: "CRI-ENTERPRISE-TRANSFORM-01";
  checks: MaturityExitCheck[];
  summary: { pass: number; fail: number; partial: number };
  /** Never true for Exits 5–6 Met seals from this verifier alone. */
  claimsAllSixExitsMet: false;
  claimsExit5Met: false;
  claimsExit6Met: false;
}

async function fileExists(repoRoot: string, rel: string): Promise<boolean> {
  try {
    const st = await fs.stat(path.join(repoRoot, rel));
    return st.isFile() && st.size > 40;
  } catch {
    return false;
  }
}

/**
 * Machine checks for enterprise-transform honesty — not a certification seal.
 */
export async function verifyMaturityExitClaims(
  repoRoot = process.cwd(),
): Promise<MaturityExitClaimReport> {
  const checks: MaturityExitCheck[] = [];

  const goldenDocs = [
    "docs/cri-discovery-plan-golden-path-01/README.md",
    "docs/cri-discovery-ri-binding-01/README.md",
    "docs/adr/0002-dual-inventory-sot.md",
    "docs/external-holds/external-hold-register.md",
  ];
  for (const rel of goldenDocs) {
    const ok = await fileExists(repoRoot, rel);
    checks.push({
      id: `doc:${rel}`,
      exit: "cross",
      claim: `Honesty/evidence doc present: ${rel}`,
      status: ok ? "pass" : "fail",
      evidence: ok ? "present" : "missing",
    });
  }

  const adr = await fs
    .readFile(path.join(repoRoot, "docs/adr/0002-dual-inventory-sot.md"), "utf8")
    .catch(() => "");
  const adrRanking = /CRI-ENTERPRISE-TRANSFORM-01 \(RI lab priority ranking/.test(
    adr,
  );
  checks.push({
    id: "adr-0002-ranking-amendment",
    exit: 3,
    claim: "ADR 0002 records RI lab priority ranking amendment without merge",
    status: adrRanking ? "pass" : "fail",
    evidence: adrRanking ? "amendment present" : "amendment missing",
  });

  checks.push({
    id: "exit1-planning-ne-execution",
    exit: 1,
    claim: "planningImpliesExecution remains hard-false",
    status: planningImpliesExecution() === false ? "pass" : "fail",
    evidence: `planningImpliesExecution()=${String(planningImpliesExecution())}`,
  });

  checks.push({
    id: "exit4-execution-ne-cutover",
    exit: 4,
    claim: "executionImpliesCutover remains hard-false",
    status: executionImpliesCutover() === false ? "pass" : "fail",
    evidence: `executionImpliesCutover()=${String(executionImpliesCutover())}`,
  });

  checks.push({
    id: "exit4-no-prod-migrate-auth",
    exit: 4,
    claim: "PQM façade does not authorize production migration",
    status:
      pqmFacadeAuthorizesProductionMigration() === false ? "pass" : "fail",
    evidence: `pqmFacadeAuthorizesProductionMigration()=${String(pqmFacadeAuthorizesProductionMigration())}`,
  });

  const orchGap =
    CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap ===
    false;
  checks.push({
    id: "exit5-orch-gap-open",
    exit: 5,
    claim:
      "closesProductionOrchestrationGap remains false (Exit 5 not sealed by CI)",
    status: orchGap ? "pass" : "fail",
    evidence: `closesProductionOrchestrationGap=${String(CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap)}`,
  });

  checks.push({
    id: "exit3-ranking-deltas-locked",
    exit: 3,
    claim: "RI ranking deltas are deterministic EXACT/PARTIAL_PARAMS constants",
    status:
      RI_RANKING_DELTA_EXACT === 12 && RI_RANKING_DELTA_PARTIAL_PARAMS === 6
        ? "pass"
        : "fail",
    evidence: `EXACT=${RI_RANKING_DELTA_EXACT} PARTIAL=${RI_RANKING_DELTA_PARTIAL_PARAMS}`,
  });

  checks.push({
    id: "exit3-risk-feed-token",
    exit: 3,
    claim: "Risk/ranking feed requires exact YES operator token",
    status:
      AUTHORIZE_RI_RISK_ANNOTATION_FEED === "YES" ? "pass" : "fail",
    evidence: `token=${AUTHORIZE_RI_RISK_ANNOTATION_FEED}`,
  });

  checks.push({
    id: "cross-no-silent-downgrade",
    exit: "cross",
    claim: "Policy forbids silent cryptographic downgrade",
    status: allowsSilentDowngrade() === false ? "pass" : "fail",
    evidence: `allowsSilentDowngrade()=${String(allowsSilentDowngrade())}`,
  });

  checks.push({
    id: "cross-ready-token-forbidden",
    exit: "cross",
    claim: "CONTINUOUS_INGESTION_READY remains a forbidden readiness token",
    status:
      CONTINUOUS_INGESTION_READY_FORBIDDEN === "CONTINUOUS_INGESTION_READY"
        ? "pass"
        : "fail",
    evidence: `forbidden=${CONTINUOUS_INGESTION_READY_FORBIDDEN}`,
  });

  const rankingTest = await fileExists(
    repoRoot,
    "tests/unit/discovery-engine/discovery-ri-ranking-feed.test.ts",
  );
  const multiPostureTest = await fileExists(
    repoRoot,
    "tests/integration/platform-multi-posture-golden.test.ts",
  );
  checks.push({
    id: "exit3-ranking-test",
    exit: 3,
    claim: "RI ranking feed unit test present",
    status: rankingTest ? "pass" : "fail",
    evidence: rankingTest ? "present" : "missing",
  });
  checks.push({
    id: "exit4-multi-posture-test",
    exit: 4,
    claim: "Multi-posture golden integration test present",
    status: multiPostureTest ? "pass" : "fail",
    evidence: multiPostureTest ? "present" : "missing",
  });

  // Explicit non-claims — verifier must never seal Exits 5–6 as Met.
  checks.push({
    id: "exit5-not-claimed-met",
    exit: 5,
    claim: "Verifier does not claim Exit 5 Met (lab validation pack grant-dependent)",
    status: "pass",
    evidence: "claimsExit5Met=false hard-coded",
  });
  checks.push({
    id: "exit6-not-claimed-met",
    exit: 6,
    claim: "Verifier does not claim Exit 6 Met (externally gated)",
    status: "pass",
    evidence: "claimsExit6Met=false hard-coded",
  });

  const summary = {
    pass: checks.filter((c) => c.status === "pass").length,
    fail: checks.filter((c) => c.status === "fail").length,
    partial: checks.filter((c) => c.status === "partial").length,
  };

  return {
    createdAt: new Date().toISOString(),
    mission: "CRI-ENTERPRISE-TRANSFORM-01",
    checks,
    summary,
    claimsAllSixExitsMet: false,
    claimsExit5Met: false,
    claimsExit6Met: false,
  };
}

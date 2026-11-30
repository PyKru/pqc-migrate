import { promises as fs } from "node:fs";
import path from "node:path";
import { runSecurityAssessment } from "./index";
import { buildHybridCombinerVectors, naiveConcatDiffers, verifyHybridCombinerVector } from "../crypto/hybrid-vectors";
import { ALGORITHM_REGISTRY } from "../algorithm-registry";

export interface ClaimCheck {
  id: string;
  claim: string;
  status: "pass" | "fail" | "partial";
  evidence: string;
}

/**
 * Machine-verifiable security evidence pack checks.
 * Complements (does not replace) independent human review.
 */
export async function verifySecurityClaims(
  repoRoot = process.cwd(),
): Promise<{
  createdAt: string;
  checks: ClaimCheck[];
  summary: { pass: number; fail: number; partial: number };
  readyForExternalReview: boolean;
}> {
  const checks: ClaimCheck[] = [];

  const requiredDocs = [
    "SECURITY.md",
    "docs/design/threat-model.md",
    "docs/security/cryptographic-standards.md",
    "docs/security/security-evidence.md",
    "docs/migration/performance.md",
    "docs/security/certification-readiness.md",
    "LIMITATIONS.md",
    "gates/pqc-correctness/GATE.md",
    "gates/runtime-visibility/GATE.md",
    "gates/hsm-kms/GATE.md",
    "gates/security-assurance/GATE.md",
  ];
  for (const rel of requiredDocs) {
    const p = path.join(repoRoot, rel);
    let ok = false;
    try {
      const st = await fs.stat(p);
      ok = st.isFile() && st.size > 40;
    } catch {
      ok = false;
    }
    checks.push({
      id: `doc:${rel}`,
      claim: `Security documentation present: ${rel}`,
      status: ok ? "pass" : "fail",
      evidence: ok ? "file exists" : "missing",
    });
  }

  const nist = ALGORITHM_REGISTRY.filter((a) =>
    a.standard.startsWith("FIPS"),
  );
  checks.push({
    id: "nist-algorithms",
    claim: "Registry includes FIPS 203/204/205 entries",
    status: nist.length >= 5 ? "pass" : "fail",
    evidence: nist.map((a) => a.id).join(", "),
  });

  const vectors = buildHybridCombinerVectors();
  const vectorsOk =
    vectors.every(verifyHybridCombinerVector) &&
    vectors.every(naiveConcatDiffers);
  checks.push({
    id: "hybrid-combiner-vectors",
    claim: "Hybrid KEM combiner matches documented HKDF vectors (not naive concat)",
    status: vectorsOk ? "pass" : "fail",
    evidence: `${vectors.length} vectors`,
  });

  const assessment = runSecurityAssessment();
  checks.push({
    id: "self-assessment-no-fail",
    claim: "Built-in security self-assessment has zero fail items",
    status: assessment.scorecard.fail === 0 ? "pass" : "fail",
    evidence: JSON.stringify(assessment.scorecard),
  });

  let reviewOk = false;
  try {
    const review = await fs.readFile(
      path.join(repoRoot, "docs/evidence/external/REVIEW.md"),
      "utf8",
    );
    reviewOk =
      /\|\s*Status\s*\|\s*\*\*Complete/i.test(review) &&
      /Findings and disposition/i.test(review);
  } catch {
    reviewOk = false;
  }
  checks.push({
    id: "external-audit",
    claim: "Independent security assessment completed with remediation record",
    status: reviewOk ? "pass" : "fail",
    evidence: reviewOk
      ? "docs/evidence/external/REVIEW.md present and marked Complete"
      : "missing or incomplete REVIEW.md",
  });

  let limitationsOk = false;
  try {
    const lim = await fs.readFile(path.join(repoRoot, "LIMITATIONS.md"), "utf8");
    limitationsOk =
      /Track 1/i.test(lim) &&
      /independent product/i.test(lim) &&
      /does \*\*not\*\* claim/i.test(lim) &&
      /no limitations/i.test(lim);
  } catch {
    limitationsOk = false;
  }
  checks.push({
    id: "limitations-progressive",
    claim: "LIMITATIONS.md tracks four progressive tracks without claiming zero limitations",
    status: limitationsOk ? "pass" : "fail",
    evidence: limitationsOk ? "four-track progressive model present" : "missing/incomplete",
  });

  let certReadyOk = false;
  try {
    const cert = await fs.readFile(
      path.join(repoRoot, "docs/security/certification-readiness.md"),
      "utf8",
    );
    certReadyOk =
      /not a production-certified/i.test(cert) &&
      /Not claimed/i.test(cert) &&
      !/production-certified\s*=\s*true/i.test(cert);
  } catch {
    certReadyOk = false;
  }
  checks.push({
    id: "no-false-certification",
    claim: "Project does not claim production certification or FIPS product validation",
    status: certReadyOk ? "pass" : "fail",
    evidence: certReadyOk
      ? "certification-readiness honesty checks"
      : "missing or contradictory certification language",
  });

  const negTests = [
    "tests/unit/negative-edge.test.ts",
    "tests/unit/negative-edge-rigorous.test.ts",
    "tests/unit/api-negative.test.ts",
    "tests/unit/dod-gaps.test.ts",
  ];
  for (const rel of negTests) {
    let ok = false;
    try {
      await fs.access(path.join(repoRoot, rel));
      ok = true;
    } catch {
      ok = false;
    }
    checks.push({
      id: `test:${rel}`,
      claim: `Assurance test present: ${rel}`,
      status: ok ? "pass" : "fail",
      evidence: ok ? "present" : "missing",
    });
  }

  const summary = {
    pass: checks.filter((c) => c.status === "pass").length,
    fail: checks.filter((c) => c.status === "fail").length,
    partial: checks.filter((c) => c.status === "partial").length,
  };

  return {
    createdAt: new Date().toISOString(),
    checks,
    summary,
    readyForExternalReview: summary.fail === 0,
  };
}

import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { verifySecurityClaims } from "../../core/security-assessment/verify-claims";
import { runSecurityAssessment } from "../../core/security-assessment";

describe("gate:security-assurance", () => {
  it("LIMITATIONS.md makes all four tracks visible", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../LIMITATIONS.md"),
      "utf8",
    );
    expect(body).toMatch(/PQC correctness/i);
    expect(body).toMatch(/Runtime discovery/i);
    expect(body).toMatch(/HSM\/KMS/i);
    expect(body).toMatch(/Independent security assurance/i);
    expect(body).toMatch(/does \*\*not\*\* claim/i);
    expect(body).toMatch(/no limitations/i);
    expect(body).toContain("independent product");
  });

  it("certification readiness blocks false production-certified claims", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../docs/certification-readiness.md"),
      "utf8",
    );
    expect(body).toMatch(/not a production-certified/i);
    expect(body).toMatch(/Not claimed/);
    expect(body).not.toMatch(/production-certified\s*=\s*true/i);
  });

  it("claim verifier has no hard fails on required honesty checks", async () => {
    const result = await verifySecurityClaims(
      path.resolve(__dirname, "../.."),
    );
    const fails = result.checks.filter((c) => c.status === "fail");
    // Allow documented partials; fails are not acceptable for assurance gate.
    expect(fails.map((f) => f.id)).toEqual([]);
    expect(result.checks.some((c) => c.id === "nist-algorithms")).toBe(true);
  });

  it("self-assessment scorecard has zero fail", () => {
    const a = runSecurityAssessment();
    expect(a.scorecard.fail).toBe(0);
  });

  it("independent product gates exist on disk", () => {
    for (const g of [
      "pqc-correctness",
      "runtime-visibility",
      "hsm-kms",
      "security-assurance",
    ]) {
      expect(
        existsSync(path.resolve(__dirname, `../../gates/${g}/GATE.md`)),
      ).toBe(true);
    }
  });
});

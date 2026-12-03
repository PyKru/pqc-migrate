/**
 * ASSURE-P01 tip honesty lock — milestone / Bench v4 gate language must mirror
 * store IR PASS_WITH_LIMITATIONS without inventing completion claims.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("ASSURE-P01 tip honesty", () => {
  it("milestone records PASS_WITH_LIMITATIONS and clears P0.1 IR block on Bench v4", () => {
    const milestone = readRepo("docs/migration/next-assurance-milestone.md");
    expect(milestone).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(milestone).toMatch(/Independently verified closed/);
    expect(milestone).toMatch(/Not blocked on P0\.1 IR/);
    expect(milestone).toMatch(/Not started \/ not complete/);
    expect(milestone).toMatch(/NOT APPROVED/);
    expect(milestone).not.toMatch(
      /awaiting independent reverification/,
    );
    expect(milestone).not.toMatch(
      /\*\*Blocked\*\* until P0\.1 independent closure/,
    );
    // Hard non-claims retained
    expect(milestone).toMatch(/ACCEPTED_RISK/);
    expect(milestone).toMatch(/Invent CRI-00 A1–A5 owners/);
    expect(milestone).toMatch(/Bench v4 completion/);
  });

  it("disposition doc and remediation summary stay additive and non-self-approving", () => {
    const dispositionRel =
      "docs/migration/p0-1-independent-reverification-disposition.md";
    expect(existsSync(path.join(REPO, dispositionRel))).toBe(true);
    const disposition = readRepo(dispositionRel);
    expect(disposition).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(disposition).toMatch(/1c4012e6296fad99dc9568f6850b989e98015e0d/);
    expect(disposition).toMatch(/IR-P01-01/);
    expect(disposition).toMatch(/NOT APPROVED/);
    expect(disposition).toMatch(/not started \/ not complete/i);
    expect(disposition).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);

    const summary = readRepo("docs/migration/p0-1-remediation-summary.md");
    expect(summary).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(summary).toMatch(/NOT APPROVED/);
    expect(summary).not.toMatch(
      /Findings closed \(implementation — not yet independently re-verified\)/,
    );
  });

  it("readiness bind limitation no longer claims ASSURE-P01-IR remains open", () => {
    // B78: SoT moved to capabilities/pqc_migration/bind-assurance.ts
    const bind = readRepo("capabilities/pqc_migration/bind-assurance.ts");
    expect(bind).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(bind).not.toMatch(/remains open/);
  });
});

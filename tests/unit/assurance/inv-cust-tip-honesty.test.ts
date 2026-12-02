/**
 * INV-CUST-IR tip honesty lock — pack / roadmap language must mirror store IR
 * PASS_WITH_LIMITATIONS without inventing owners or A1/complete claims.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("INV-CUST-IR tip honesty", () => {
  it("master roadmap records PASS_WITH_LIMITATIONS and clears confirm-disposition lag", () => {
    const roadmap = readRepo(
      "docs/roadmap/pqc-migration-platform-master-roadmap.md",
    );
    expect(roadmap).toMatch(/INV-CUST-IR/);
    expect(roadmap).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(roadmap).toMatch(
      /docs\/assurance\/inventory-custody\/independent-review\.md/,
    );
    expect(roadmap).toMatch(/L-INV-CUST-IR/);
    expect(roadmap).toMatch(/NOT APPROVED/);
    expect(roadmap).not.toMatch(
      /INV-CUST \| Implementation reported; independent verification status needs confirmation/,
    );
    expect(roadmap).not.toMatch(
      /confirm final independent-review disposition/,
    );
    // Hard non-claims retained on tip
    expect(roadmap).toMatch(/ACCEPTED_RISK/);
    expect(roadmap).toMatch(/OWNER_UNKNOWN|owners remain unknown|No invented owners|no invented CRI-00 owners/i);
    expect(roadmap).toMatch(/ADVANCED_NOT_COMPLETE|A1 \/ hybrid \/ agility \*\*complete\*\*|hybrid ≠ complete/i);
  });

  it("additive independent-review disposition stays non-self-approving", () => {
    const dispositionRel =
      "docs/assurance/inventory-custody/independent-review.md";
    expect(existsSync(path.join(REPO, dispositionRel))).toBe(true);
    const disposition = readRepo(dispositionRel);
    expect(disposition).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(disposition).toMatch(/1c4012e6296fad99dc9568f6850b989e98015e0d/);
    expect(disposition).toMatch(/6a09229/);
    expect(disposition).toMatch(/L-INV-CUST-IR-01/);
    expect(disposition).toMatch(/L-INV-CUST-IR-02/);
    expect(disposition).toMatch(/L-INV-CUST-IR-03/);
    expect(disposition).toMatch(/L-INV-CUST-IR-04/);
    expect(disposition).toMatch(/L-INV-CUST-IR-05/);
    expect(disposition).toMatch(/NOT APPROVED/);
    expect(disposition).toMatch(/Does \*\*not\*\* invent CRI-00 owners/);
    expect(disposition).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);
    expect(disposition).toMatch(/Not unqualified PASS/i);
    expect(disposition).toMatch(/A1 custody/);
    expect(disposition).toMatch(/hybrid assurance|cryptographic agility/i);
    expect(disposition).toMatch(/\*\*complete\*\*/);
  });

  it("INV-CUST pack README mirrors IR disposition without READY_FOR_IR lag", () => {
    const readme = readRepo("docs/assurance/inventory-custody/README.md");
    expect(readme).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(readme).toMatch(/independent-review\.md/);
    expect(readme).toMatch(/NOT APPROVED/);
    expect(readme).toMatch(/L-INV-CUST-IR-01/);
    expect(readme).not.toMatch(
      /\|\s*Status\s*\|\s*`IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`\s*\|/,
    );
    expect(readme).toMatch(/A1 \/ hybrid \/ agility \*\*complete\*\*/);
  });

  it("remediation report no longer presents READY_FOR_IR as current status", () => {
    const report = readRepo(
      "docs/assurance/inventory-custody/inv-cust-remediation-report.md",
    );
    expect(report).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(report).toMatch(/independent-review\.md/);
    expect(report).toMatch(/NOT APPROVED/);
    expect(report).not.toMatch(
      /^\*\*Status:\*\* `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`/m,
    );
    expect(report).not.toMatch(
      /^\*\*Status:\*\* `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`$/m,
    );
  });

  it("docs index and lab boundary cite PASS_WITH_LIMITATIONS", () => {
    const index = readRepo("docs/README.md");
    expect(index).toMatch(
      /assurance\/inventory-custody\/[^\n]*PASS_WITH_LIMITATIONS/,
    );

    const lab = readRepo("examples/cvr-lab/README.md");
    expect(lab).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(lab).not.toMatch(
      /INV-CUST \| `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`/,
    );
  });
});

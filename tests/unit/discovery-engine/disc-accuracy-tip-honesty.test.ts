/**
 * DISC-ACCURACY-IR tip honesty lock — discovery accuracy docs must mirror
 * store IR PASS_WITH_LIMITATIONS without inventing production accuracy claims.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("DISC-ACCURACY-IR tip honesty", () => {
  it("final report records PASS_WITH_LIMITATIONS and clears READY-FOR-IR handoff lag", () => {
    const report = readRepo("docs/discovery/accuracy-hardening-final-report.md");
    expect(report).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(report).toMatch(
      /INDEPENDENTLY VERIFIED WITH LIMITATIONS/,
    );
    expect(report).toMatch(/NOT APPROVED/);
    expect(report).toMatch(/Not.*production-accuracy/i);
    expect(report).toMatch(
      /accuracy-hardening-independent-review-disposition\.md/,
    );
    // Must not leave the pre-IR handoff as the live final decision heading
    expect(report).not.toMatch(
      /^### HARDENING COMPLETE — READY FOR INDEPENDENT VERIFICATION\s*$/m,
    );
  });

  it("additive disposition stays non-self-approving and retains L-DISC-IR residuals", () => {
    const dispositionRel =
      "docs/discovery/accuracy-hardening-independent-review-disposition.md";
    expect(existsSync(path.join(REPO, dispositionRel))).toBe(true);
    const disposition = readRepo(dispositionRel);
    expect(disposition).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(disposition).toMatch(/1c4012e6296fad99dc9568f6850b989e98015e0d/);
    expect(disposition).toMatch(/ADV-DISC-001/);
    expect(disposition).toMatch(/ADV-DISC-003/);
    expect(disposition).toMatch(/L-DISC-IR-01/);
    expect(disposition).toMatch(/L-DISC-IR-05/);
    expect(disposition).toMatch(/L-DISC-IR-07/);
    expect(disposition).toMatch(/NOT APPROVED/);
    expect(disposition).toMatch(/Not\*\* production accuracy/i);
    expect(disposition).toMatch(/Does \*\*not\*\* invent CRI-00 owners/);
    expect(disposition).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);
    expect(disposition).toMatch(/hybrid assurance|cryptographic agility/i);
    expect(disposition).toMatch(/\*\*complete\*\*/);
  });

  it("accuracy roadmap marks re-verification done without production-accuracy claim", () => {
    const roadmap = readRepo("docs/discovery/discovery-accuracy-roadmap.md");
    expect(roadmap).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(roadmap).toMatch(
      /\*\*Independent re-verification\*\* — \*\*Done\*\*/,
    );
    expect(roadmap).toMatch(/not.*production accuracy/i);
    expect(roadmap).toMatch(
      /accuracy-hardening-independent-review-disposition\.md/,
    );
  });

  it("frozen pre-hardening review docs point forward without rewriting the old verdict", () => {
    const review = readRepo("docs/discovery/independent-review.md");
    expect(review).toMatch(/Later update/);
    expect(review).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(review).toMatch(
      /READY FOR DISCOVERY ACCURACY & INTELLIGENCE HARDENING/,
    );
    expect(review).toMatch(/10141747d1035cdc6935c06b5a0f7e0eca141467/);

    const summary = readRepo("docs/discovery/independent-review-summary.md");
    expect(summary).toMatch(/Later update/);
    expect(summary).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(summary).toMatch(
      /READY FOR DISCOVERY ACCURACY & INTELLIGENCE HARDENING/,
    );
  });

  it("docs index discovery assurance row mirrors IR disposition", () => {
    const index = readRepo("docs/README.md");
    expect(index).toMatch(
      /discovery\/accuracy-hardening-independent-review-disposition\.md/,
    );
    expect(index).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(index).toMatch(/not production accuracy/i);
  });
});

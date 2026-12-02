/**
 * ENG17-IR tip honesty lock — roadmap / pack language must mirror store IR
 * PASS_WITH_LIMITATIONS without inventing completion or owner claims.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("ENG17-IR tip honesty", () => {
  it("master roadmap records PASS_WITH_LIMITATIONS and clears ENG-17 IR pending checkbox", () => {
    const roadmap = readRepo(
      "docs/roadmap/pqc-migration-platform-master-roadmap.md",
    );
    expect(roadmap).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(roadmap).toMatch(
      /- \[x\] Independent review of ENG-17 assessment pack \+ L-IR17 honesty/,
    );
    expect(roadmap).not.toMatch(
      /- \[ \] Independent review of ENG-17 assessment pack \+ L-IR17 honesty/,
    );
    expect(roadmap).not.toMatch(
      /independent review of ENG-17 pending/i,
    );
    expect(roadmap).not.toMatch(
      /independent review of the assessment pack still pending/i,
    );
    expect(roadmap).toMatch(/L-IR17-01/);
    expect(roadmap).toMatch(/NOT APPROVED/);
    // Hard non-claims retained
    expect(roadmap).toMatch(/ACCEPTED_RISK/);
    expect(roadmap).toMatch(/OWNER_UNKNOWN|owners remain unknown|No invented owners/i);
    expect(roadmap).toMatch(/ADVANCED_NOT_COMPLETE|A1 not complete|hybrid ≠ complete/i);
  });

  it("additive independent-review disposition stays non-self-approving", () => {
    const dispositionRel = "docs/cri/engineering-17/independent-review.md";
    expect(existsSync(path.join(REPO, dispositionRel))).toBe(true);
    const disposition = readRepo(dispositionRel);
    expect(disposition).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(disposition).toMatch(/1c4012e6296fad99dc9568f6850b989e98015e0d/);
    expect(disposition).toMatch(/L-IR17-01/);
    expect(disposition).toMatch(/L-IR17-02/);
    expect(disposition).toMatch(/L-IR17-03/);
    expect(disposition).toMatch(/NOT APPROVED/);
    expect(disposition).toMatch(/Does \*\*not\*\* invent CRI-00 owners/);
    expect(disposition).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);
    expect(disposition).toMatch(/Not unqualified PASS/i);
    expect(disposition).toMatch(/hybrid assurance|cryptographic agility/i);
    expect(disposition).toMatch(/\*\*complete\*\*/);
  });

  it("ENG-17 pack README mirrors IR disposition without awaiting-IR lag", () => {
    const readme = readRepo("docs/cri/engineering-17/README.md");
    expect(readme).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(readme).toMatch(/NOT APPROVED/);
    expect(readme).toMatch(/independent-review\.md/);
    expect(readme).not.toMatch(/awaiting IR/);
    expect(readme).toMatch(/CRI_ENG17_IR_LIMITATIONS_RETAINED/);
  });

  it("docs index no longer lists ENG-17 IR as pending", () => {
    const index = readRepo("docs/README.md");
    expect(index).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(index).not.toMatch(
      /ENG-17 controlled-pilot ops acceptance[^\n]*independent review pending/,
    );
    expect(index).not.toMatch(/\*\*Next gated directions:\*\* ENG-17 independent review/);
  });
});

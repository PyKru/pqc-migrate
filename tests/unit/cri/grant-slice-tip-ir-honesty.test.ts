/**
 * Grant-slice tip IR honesty lock — tip packs/roadmap must mirror store IR
 * dispositions without inventing completion or owner claims.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

const DISPOSITIONS: Array<{
  rel: string;
  verdict: "PASS" | "PASS_WITH_LIMITATIONS";
}> = [
  { rel: "docs/cvr-01/phase-3/independent-review.md", verdict: "PASS" },
  {
    rel: "docs/bench-03/independent-review.md",
    verdict: "PASS_WITH_LIMITATIONS",
  },
  {
    rel: "docs/bench-04/independent-review.md",
    verdict: "PASS_WITH_LIMITATIONS",
  },
  {
    rel: "docs/cri/ops-hardening/independent-review.md",
    verdict: "PASS_WITH_LIMITATIONS",
  },
  { rel: "docs/ops-ingest/independent-review.md", verdict: "PASS" },
  { rel: "docs/ops-scale/independent-review.md", verdict: "PASS" },
  {
    rel: "docs/cri/cri-03/independent-review.md",
    verdict: "PASS_WITH_LIMITATIONS",
  },
  {
    rel: "docs/cri/cri-04/independent-review.md",
    verdict: "PASS_WITH_LIMITATIONS",
  },
  {
    rel: "docs/cri/cri-05/independent-review.md",
    verdict: "PASS_WITH_LIMITATIONS",
  },
  {
    rel: "docs/cvr-01/cri-00/a1-custody-independent-review.md",
    verdict: "PASS_WITH_LIMITATIONS",
  },
];

describe("Grant-slice tip IR honesty", () => {
  it("additive tip dispositions exist with store IR verdicts and NOT APPROVED honesty land", () => {
    for (const { rel, verdict } of DISPOSITIONS) {
      expect(existsSync(path.join(REPO, rel)), rel).toBe(true);
      const body = readRepo(rel);
      expect(body, rel).toMatch(new RegExp(verdict));
      expect(body, rel).toMatch(/NOT APPROVED/);
      expect(body, rel).not.toMatch(/ACCEPTED_RISK\s*=\s*[1-9]/);
    }
  });

  it("master roadmap clears grant-slice IR pending checkboxes and mirrors dispositions", () => {
    const roadmap = readRepo(
      "docs/roadmap/pqc-migration-platform-master-roadmap.md",
    );
    expect(roadmap).toMatch(/Grant-slice tip IR honesty/);
    expect(roadmap).toMatch(
      /- \[x\] Independent review of OPS-HARDEN pack/,
    );
    expect(roadmap).toMatch(
      /- \[x\] Independent review of continuous-ingest \/ scale-validation product slices/,
    );
    expect(roadmap).toMatch(
      /- \[x\] Independent review of Phase 3 product tip/,
    );
    expect(roadmap).toMatch(
      /- \[x\] Independent review of CRI-03 diversity tip/,
    );
    expect(roadmap).toMatch(
      /- \[x\] Independent review of CRI-04 hybrid tip/,
    );
    expect(roadmap).toMatch(
      /- \[x\] Independent review of CRI-05 agility tip/,
    );
    expect(roadmap).not.toMatch(
      /- \[ \] Independent review of OPS-HARDEN pack/,
    );
    expect(roadmap).not.toMatch(
      /- \[ \] Independent review of Phase 3 product tip/,
    );
    expect(roadmap).not.toMatch(
      /- \[ \] Independent review of CRI-03 diversity tip/,
    );
    expect(roadmap).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(roadmap).toMatch(/ADVANCED_NOT_COMPLETE/);
    expect(roadmap).toMatch(/OWNER_UNKNOWN|owners unknown|No invented owners/i);
    expect(roadmap).toMatch(/ACCEPTED_RISK/);
    expect(roadmap).toMatch(/NOT APPROVED/);
    expect(roadmap).toMatch(/hybrid ≠ complete|agile ≠ complete/i);
  });

  it("docs index no longer lists grant-slice product IRs as next gated directions", () => {
    const index = readRepo("docs/README.md");
    expect(index).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(index).not.toMatch(
      /\*\*Next gated directions:\*\* OPS-HARDEN independent review/,
    );
    expect(index).not.toMatch(
      /\*\*Next gated directions:\*\* INV-CUST tip honesty/,
    );
    expect(index).toMatch(/INV-CUST-IR tip honesty is \*\*`PASS_WITH_LIMITATIONS`\*\*/);
    expect(index).toMatch(/ADVANCED_NOT_COMPLETE/);
    expect(index).toMatch(/tip honesty land \*\*NOT APPROVED\*\*/);
  });

  it("A1 tip disposition retains ADVANCED_NOT_COMPLETE and refuses complete claims", () => {
    const a1 = readRepo("docs/cvr-01/cri-00/a1-custody-independent-review.md");
    expect(a1).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(a1).toMatch(/ADVANCED_NOT_COMPLETE/);
    expect(a1).toMatch(/\*\*Not\*\* A1 cryptographic custody \*\*complete\*\*/i);
    expect(a1).toMatch(/cryptographicCustodyComplete|A1 complete|false/i);
    const design = readRepo("docs/cvr-01/cri-00/a1-custody-live-broker.md");
    expect(design).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(design).toMatch(/ADVANCED_NOT_COMPLETE/);
    expect(design).not.toMatch(/awaiting independent review/i);
  });

  it("pack READMEs cite tip dispositions without awaiting-IR lag", () => {
    const packs = [
      "docs/cvr-01/phase-3/README.md",
      "docs/bench-03/README.md",
      "docs/bench-04/README.md",
      "docs/cri/ops-hardening/README.md",
      "docs/ops-ingest/README.md",
      "docs/ops-scale/README.md",
      "docs/cri/cri-03/README.md",
      "docs/cri/cri-04/README.md",
      "docs/cri/cri-05/README.md",
    ];
    for (const rel of packs) {
      const body = readRepo(rel);
      expect(body, rel).toMatch(/independent-review\.md/);
      expect(body, rel).toMatch(/PASS_WITH_LIMITATIONS|\*\*`?PASS`?\*\*/);
      expect(body, rel).toMatch(/NOT APPROVED/);
      expect(body, rel).not.toMatch(/awaiting Independent Reviewer/i);
      expect(body, rel).not.toMatch(/awaiting independent review/i);
    }
  });
});

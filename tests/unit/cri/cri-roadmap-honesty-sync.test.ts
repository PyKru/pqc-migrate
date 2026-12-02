/**
 * CRI execution roadmap honesty lock — clear stale IR-pending /
 * unauthorized CRI-01/02 narrative while retaining EXTERNAL_HOLD /
 * ADVANCED_NOT_COMPLETE / non-complete claims.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ROADMAP = "docs/roadmap/cryptographic-resilience-intelligence-roadmap.md";

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("CRI roadmap honesty sync (CRI-ROADMAP-HONESTY-SYNC)", () => {
  it("mirrors CRI-03/04/05 store IR dispositions and clears IR-pending lag", () => {
    const body = readRepo(ROADMAP);
    expect(body).toMatch(/CRI-ROADMAP-HONESTY-SYNC/);
    expect(body).toMatch(/CRI_03_AUTHORIZED[\s\S]*PASS_WITH_LIMITATIONS/);
    expect(body).toMatch(/CRI_04_AUTHORIZED[\s\S]*PASS_WITH_LIMITATIONS/);
    expect(body).toMatch(/CRI_05_AUTHORIZED[\s\S]*PASS_WITH_LIMITATIONS/);
    expect(body).toMatch(/docs\/cri\/cri-03\/independent-review\.md/);
    expect(body).toMatch(/docs\/cri\/cri-04\/independent-review\.md/);
    expect(body).toMatch(/docs\/cri\/cri-05\/independent-review\.md/);
    expect(body).not.toMatch(/IR pending/);
    expect(body).not.toMatch(/pending Independent Review/);
  });

  it("clears unauthorized CRI-01/02 core narrative against ENG-15 tip", () => {
    const body = readRepo(ROADMAP);
    expect(body).toMatch(/CRI_01_02_CAPABILITY_COHERENT_WITH_LIMITATIONS/);
    expect(body).toMatch(/Authorized under `CRI-ENGINEERING-01`/);
    expect(body).toMatch(/\*\*Granted\*\* under `CRI-ENGINEERING-01`/);
    expect(body).not.toMatch(/\| Authorization \| \*\*Not granted\*\*/);
    expect(body).not.toMatch(/CRI-02…05 \| Proposal placeholders only/);
    expect(body).not.toMatch(/\*\*0\*\* authorized CRI feature implementations/);
    expect(body).not.toMatch(
      /No CRI-01…05 implementation, Phase 3, exposure scoring, or migration execution is authorized by this document/,
    );
    expect(body).toMatch(
      /- \[x\] Shared parameter-aware research model design freeze/,
    );
    expect(body).toMatch(
      /- \[x\] Staged CRI-01 and\/or CRI-02 core against shared model/,
    );
    expect(body).not.toMatch(
      /- \[ \] Shared parameter-aware research model design freeze \(CRI-01 ∥ CRI-02\) — \*unauthorized\*/,
    );
  });

  it("retains EXTERNAL_HOLD / ADVANCED_NOT_COMPLETE / non-complete honesty", () => {
    const body = readRepo(ROADMAP);
    expect(body).toMatch(/EXTERNAL_HOLD/);
    expect(body).toMatch(/ADVANCED_NOT_COMPLETE/);
    expect(body).toMatch(/hybrid ≠ complete|hybrid labeling \*\*≠\*\* hybrid assurance complete/i);
    expect(body).toMatch(/agile ≠ complete|agile labeling \*\*≠\*\* cryptographic agility complete/i);
    expect(body).toMatch(/OWNER_UNKNOWN|All \*\*UNKNOWN\*\*/);
    expect(body).toMatch(/ACCEPTED_RISK=0/);
    expect(body).toMatch(/NOT APPROVED/);
    expect(body).toMatch(/Enterprise readiness \| \*\*Not claimed\*\*/);
    expect(body).toMatch(/Criticality mapping/);
    expect(body).toMatch(/Independent implementation interoperability/);
    expect(body).toMatch(/Migration validation evidence/);
    expect(body).toMatch(/Continuous reassessment/);
    expect(body).toMatch(/Migration execution remains separately unauthorized/);
  });
});

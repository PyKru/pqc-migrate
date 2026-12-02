/**
 * Master-roadmap gate language refresh lock — OPS / ingest / scale / Phase 3
 * must not be narrated as ungated or falsely pending IR after tipped grants.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("master roadmap gate language refresh (OPS / ingest / scale / Phase 3)", () => {
  it("does not claim OPS/ingest/scale/Phase 3 still need authorization", () => {
    const roadmap = readRepo(
      "docs/roadmap/pqc-migration-platform-master-roadmap.md",
    );
    expect(roadmap).not.toMatch(
      /scale validation, continuous ingestion, and Phase 3 each still need separate authorization/i,
    );
    expect(roadmap).not.toMatch(
      /OPS-HARDEN \(cadence monitor \+ same-host process lock\) is \*\*implemented pending independent review\*\*/i,
    );
    expect(roadmap).toMatch(/PHASE_3_AUTHORIZED/);
    expect(roadmap).toMatch(/IMPLEMENTATION_AUTHORIZED/);
    expect(roadmap).toMatch(/OPS-HARDEN/);
  });

  it("records store IR dispositions and clears false pending-IR checkboxes", () => {
    const roadmap = readRepo(
      "docs/roadmap/pqc-migration-platform-master-roadmap.md",
    );
    expect(roadmap).toMatch(
      /- \[x\] Independent review of OPS-HARDEN pack/,
    );
    expect(roadmap).not.toMatch(
      /- \[ \] Independent review of OPS-HARDEN pack/,
    );
    expect(roadmap).toMatch(
      /- \[x\] Independent review of continuous-ingest \/ scale-validation product slices/,
    );
    expect(roadmap).not.toMatch(
      /- \[ \] Independent review of continuous-ingest \/ scale-validation product slices/,
    );
    expect(roadmap).toMatch(
      /- \[x\] Independent review of Phase 3 product tip/,
    );
    expect(roadmap).not.toMatch(
      /- \[ \] Independent review of Phase 3 product tip/,
    );
    expect(roadmap).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(roadmap).toMatch(/store IR \*\*`PASS`\*\*/);
    expect(roadmap).toMatch(/NOT APPROVED/);
  });

  it("retains honesty residuals (no readiness / ownership overclaims)", () => {
    const roadmap = readRepo(
      "docs/roadmap/pqc-migration-platform-master-roadmap.md",
    );
    expect(roadmap).toMatch(/CONTINUOUS_INGESTION_READY/);
    expect(roadmap).toMatch(/Do \*\*not\*\* emit `CONTINUOUS_INGESTION_READY`/i);
    expect(roadmap).toMatch(/production scale \*\*not\*\* established/i);
    expect(roadmap).toMatch(/EXTERNAL_HOLD/);
    expect(roadmap).toMatch(/OWNER_UNKNOWN|owners unknown|No invented owners/i);
    expect(roadmap).toMatch(/ACCEPTED_RISK/);
    expect(roadmap).toMatch(/ADVANCED_NOT_COMPLETE|A1 not complete|hybrid ≠ complete/i);
    expect(roadmap).toMatch(/Unqualified enterprise readiness[\s\S]*Not supported|enterprise readiness has \*\*not\*\* been established/i);
    expect(roadmap).toMatch(/not yet an unqualified enterprise-ready product/i);
  });

  it("CRI roadmap Phase 3 row mirrors store IR without claiming ungated", () => {
    const criRoadmap = readRepo(
      "docs/roadmap/cryptographic-resilience-intelligence-roadmap.md",
    );
    expect(criRoadmap).toMatch(/PHASE_3_AUTHORIZED/);
    expect(criRoadmap).toMatch(/store IR \*\*`PASS`\*\*/);
    expect(criRoadmap).toMatch(/NOT APPROVED/);
    expect(criRoadmap).toMatch(/EXTERNAL_HOLD/);
  });
});

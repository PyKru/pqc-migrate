/**
 * LIMITATIONS-DEPTH scope honesty lock — NOT_MEASURED / EXTERNAL; no fabricated evidence.
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  LIMITATIONS_DEPTH_ENGINEERING_SLICE,
  LIMITATIONS_DEPTH_EVIDENCE_CLASS,
  LIMITATIONS_DEPTH_EVIDENCE_PATH,
  LIMITATIONS_DEPTH_LIVE_SOAK_PATH,
  LIMITATIONS_DEPTH_MEASUREMENT,
  LIMITATIONS_DEPTH_NON_CLAIMS,
  LIMITATIONS_DEPTH_PACK_DOCUMENTS,
  LIMITATIONS_DEPTH_RESIDUAL_IDS,
  LIMITATIONS_DEPTH_SCOPE_STATUS,
  LIMITATIONS_DEPTH_WORKER_IDS,
  assertLimitationsDepthScopeHonest,
  buildLimitationsDepthScopeEvidence,
  limitationsDepthScopeDigest,
} from "../../core/limitations/depth-scope";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

function readRepo(rel: string): string {
  return readFileSync(path.join(REPO, rel), "utf8");
}

describe("LIMITATIONS-DEPTH scope lock", () => {
  it("scopes new residual IDs as NOT_MEASURED / EXTERNAL without fabricating evidence", () => {
    assertLimitationsDepthScopeHonest(REPO);
    const evidence = buildLimitationsDepthScopeEvidence(REPO);

    expect(evidence.engineeringSlice).toBe(LIMITATIONS_DEPTH_ENGINEERING_SLICE);
    expect(evidence.scopeStatus).toBe(LIMITATIONS_DEPTH_SCOPE_STATUS);
    expect(evidence.scopeStatus).toBe("LIMITATIONS_DEPTH_SCOPE_COMPLETE");
    expect(evidence.measurementDefault).toBe(LIMITATIONS_DEPTH_MEASUREMENT);
    expect(evidence.evidenceClassDefault).toBe(LIMITATIONS_DEPTH_EVIDENCE_CLASS);
    expect(evidence.selfCheck).toBe("NOT APPROVED");
    expect(evidence.residuals.map((r) => r.residualId)).toEqual([
      ...LIMITATIONS_DEPTH_RESIDUAL_IDS,
    ]);
    expect([...evidence.workerIds]).toEqual([...LIMITATIONS_DEPTH_WORKER_IDS]);
    expect(evidence.cavpPacksPresent).toBe(false);
    expect(evidence.orgSoakEvidencePresent).toBe(false);
    expect(evidence.gateCloudPromoted).toBe(false);
    expect(evidence.gateRuntimePromotedTo1).toBe(false);
    expect(evidence.liveSoakArtifactPresent).toBe(
      existsSync(path.join(REPO, LIMITATIONS_DEPTH_LIVE_SOAK_PATH)),
    );
    expect(evidence.liveSoakArtifactPresent).toBe(false);
    expect(evidence.nonClaims).toEqual([...LIMITATIONS_DEPTH_NON_CLAIMS]);
    expect(evidence.evidenceDigest).toBe(limitationsDepthScopeDigest(REPO));

    for (const r of evidence.residuals) {
      expect(r.measurement).toBe("NOT_MEASURED");
      expect(r.evidenceClass).toBe("EXTERNAL");
      expect(r.sameIdReopen).toBe(false);
    }
  });

  it("keeps tip docs and gates honest about absent soak / CAVP / org soak", () => {
    for (const doc of LIMITATIONS_DEPTH_PACK_DOCUMENTS) {
      expect(existsSync(path.join(REPO, doc)), doc).toBe(true);
    }

    const rootLim = readRepo("LIMITATIONS.md");
    expect(rootLim).toMatch(/L-DEPTH-01/);
    expect(rootLim).toMatch(/L-DEPTH-02/);
    expect(rootLim).toMatch(/L-DEPTH-03/);
    expect(rootLim).toMatch(/NOT_MEASURED/);
    expect(rootLim).toMatch(/EXTERNAL/);
    expect(rootLim).toMatch(/L-DEPTH-KMS-LIVE/);
    expect(rootLim).toMatch(/L-DEPTH-CAVP/);
    expect(rootLim).toMatch(/L-DEPTH-ORG-SOAK/);

    const readme = readRepo("docs/limitations-depth/README.md");
    expect(readme).toMatch(/LIMITATIONS_DEPTH_SCOPE_COMPLETE/);
    expect(readme).toMatch(/NOT APPROVED/);
    expect(readme).toMatch(/Do not fabricate|Refuses to fabricate|Must not/i);

    const residuals = readRepo("docs/limitations-depth/residual-ids.md");
    expect(residuals).toMatch(/NOT_MEASURED/);
    expect(residuals).toMatch(/EXTERNAL/);
    expect(residuals).toMatch(/cloud-kms-soak-latest\.json/);
    expect(residuals).toMatch(/CAVP/);

    const hsmGate = readRepo("gates/hsm-kms/GATE.md");
    expect(hsmGate).toMatch(/L-DEPTH-01/);
    expect(hsmGate).not.toMatch(/^\*\*Product version:\*\* `0\.2\.0-cloud`/m);

    const pqcGate = readRepo("gates/pqc-correctness/GATE.md");
    expect(pqcGate).toMatch(/L-DEPTH-02/);
    expect(pqcGate).toMatch(/Deterministic KATs ≠ CAVP|KATs ≠ FIPS/);

    const rtGate = readRepo("gates/runtime-visibility/GATE.md");
    expect(rtGate).toMatch(/L-DEPTH-03/);
    expect(rtGate).toMatch(/0\.1\.0-alpha/);

    expect(existsSync(path.join(REPO, LIMITATIONS_DEPTH_LIVE_SOAK_PATH))).toBe(
      false,
    );

    const onDisk = JSON.parse(
      readRepo(LIMITATIONS_DEPTH_EVIDENCE_PATH),
    ) as ReturnType<typeof buildLimitationsDepthScopeEvidence>;
    expect(onDisk.scopeStatus).toBe("LIMITATIONS_DEPTH_SCOPE_COMPLETE");
    expect(onDisk.liveSoakArtifactPresent).toBe(false);
    expect(onDisk.cavpPacksPresent).toBe(false);
    expect(onDisk.orgSoakEvidencePresent).toBe(false);
    expect(onDisk.selfCheck).toBe("NOT APPROVED");
    expect(onDisk.evidenceDigest).toBe(limitationsDepthScopeDigest(REPO));
  });

  it("does not reopen parent L-PQC-01/02 · L-HSM-01/02 · L-RT-01/03 as mitigated", () => {
    const rootLim = readRepo("LIMITATIONS.md");
    expect(rootLim).toMatch(
      /\| L-PQC-01 \|[\s\S]*?\|\s*\*\*partial\*\*/,
    );
    expect(rootLim).toMatch(
      /\| L-HSM-02 \|[\s\S]*?\|\s*\*\*partial\*\*/,
    );
    expect(rootLim).toMatch(
      /\| L-RT-03 \|[\s\S]*?\|\s*\*\*partial\*\*/,
    );
    expect(rootLim).toMatch(/not same-ID reopen/i);
  });
});

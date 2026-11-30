/**
 * CVR-01 Phase 2 M1 — research source ingestion & provenance.
 */
import { describe, expect, it, beforeEach } from "vitest";
import {
  mkdtempSync,
  writeFileSync,
  symlinkSync,
  mkdirSync,
  readFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CvrCaseService,
  CvrCaseStore,
  CvrDomainError,
} from "../../../cvr";
import {
  ingestResearchArtifact,
  verifyDisclosureArtifact,
  listResearchSources,
} from "../../../cvr/research";

const REPO = path.resolve(__dirname, "../../..");
const FIX = "tests/fixtures/cvr-phase2";

function tmpSvc() {
  const dir = mkdtempSync(path.join(tmpdir(), "cvr-p2-m1-"));
  const store = new CvrCaseStore(dir);
  const service = new CvrCaseService(store);
  return { store, service, dir };
}

describe("Phase 2 M1 — research ingestion", () => {
  let store: CvrCaseStore;
  let service: CvrCaseService;
  let caseId: string;

  beforeEach(() => {
    ({ store, service } = tmpSvc());
    caseId = service.createCase({
      label: "m1",
      synthetic: true,
      seed: "m1-case",
    }).case.caseId;
  });

  it("1. valid source — ingests and preserves artifact digest", () => {
    const r = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/sensational-pq-break.json`,
      sourceId: "src-cvr-synthetic",
      seed: "m1-valid",
    }, { repoRoot: REPO });
    expect(r.created).toBe(true);
    expect(r.disclosure.authenticityAssessment).toBe("ALLOWLISTED_LOCAL");
    expect(r.disclosure.sourceCategory).toBe("synthetic-lab");
    expect(r.disclosure.contentDigest).toMatch(/^[a-f0-9]{64}$/);
    expect(r.artifactStoredPath).toBeTruthy();
    expect(existsSync(r.artifactStoredPath!)).toBe(true);
    const v = verifyDisclosureArtifact(store, caseId, r.disclosure.disclosureId);
    expect(v.ok).toBe(true);
    expect(listResearchSources().some((s) => s.id === "src-cvr-synthetic")).toBe(true);
  });

  it("2. unknown source — rejected", () => {
    expect(() =>
      ingestResearchArtifact(service, store, caseId, {
        artifactPath: `${FIX}/plain.txt`,
        sourceId: "src-does-not-exist",
      }, { repoRoot: REPO }),
    ).toThrow(CvrDomainError);
    try {
      ingestResearchArtifact(service, store, caseId, {
        artifactPath: `${FIX}/plain.txt`,
        sourceId: "src-does-not-exist",
      }, { repoRoot: REPO });
    } catch (e) {
      expect((e as CvrDomainError).code).toBe("INGEST_REJECTED");
    }
  });

  it("3. authentication failure — disabled source", () => {
    expect(() =>
      ingestResearchArtifact(service, store, caseId, {
        artifactPath: `${FIX}/plain.txt`,
        sourceId: "src-nist-csrc",
      }, { repoRoot: REPO }),
    ).toThrow(/not enabled|INGEST_REJECTED/i);
  });

  it("4. modified artifact — digest verification fails", () => {
    const r = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/multi-claim.json`,
      sourceId: "src-cvr-synthetic",
      seed: "m1-mod",
    }, { repoRoot: REPO });
    writeFileSync(r.artifactStoredPath!, '{"tampered":true}');
    const v = verifyDisclosureArtifact(store, caseId, r.disclosure.disclosureId);
    expect(v.ok).toBe(false);
    expect(v.detail).toMatch(/mismatch/i);
  });

  it("5. truncated/empty artifact — rejected", () => {
    expect(() =>
      ingestResearchArtifact(service, store, caseId, {
        artifactPath: `${FIX}/empty.json`,
        sourceId: "src-cvr-synthetic",
      }, { repoRoot: REPO }),
    ).toThrow(/truncated|empty/i);
  });

  it("6. oversized artifact — rejected", () => {
    const big = path.join(REPO, FIX, "oversized-tmp.bin");
    writeFileSync(big, Buffer.alloc(2_000_001, 0x41));
    try {
      expect(() =>
        ingestResearchArtifact(service, store, caseId, {
          artifactPath: `${FIX}/oversized-tmp.bin`,
          sourceId: "src-cvr-synthetic",
          contentType: "text/plain",
        }, { repoRoot: REPO }),
      ).toThrow(/oversized/i);
    } finally {
      try {
        const { unlinkSync } = require("node:fs") as typeof import("node:fs");
        unlinkSync(big);
      } catch { /* ignore */ }
    }
  });

  it("7. unsupported content type — rejected", () => {
    expect(() =>
      ingestResearchArtifact(service, store, caseId, {
        artifactPath: `${FIX}/plain.txt`,
        sourceId: "src-cvr-synthetic",
        contentType: "application/x-msdownload",
      }, { repoRoot: REPO }),
    ).toThrow(/unsupported content type/i);
  });

  it("8. duplicate ingestion — returns existing", () => {
    const a = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/reduced-round.json`,
      sourceId: "src-cvr-synthetic",
      seed: "m1-dup-a",
    }, { repoRoot: REPO });
    const b = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/reduced-round.json`,
      sourceId: "src-cvr-synthetic",
      seed: "m1-dup-b",
    }, { repoRoot: REPO });
    expect(b.created).toBe(false);
    expect(b.disclosure.disclosureId).toBe(a.disclosure.disclosureId);
    expect(b.warnings.some((w) => /duplicate/i.test(w))).toBe(true);
  });

  it("9. changed source revision — distinct digests create distinct disclosures", () => {
    const v1 = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/revision-v1.json`,
      sourceId: "src-cvr-synthetic",
      sourceRevision: "v1",
      seed: "m1-rev1",
    }, { repoRoot: REPO });
    const v2 = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/revision-v2-correction.json`,
      sourceId: "src-cvr-synthetic",
      sourceRevision: "v2",
      seed: "m1-rev2",
    }, { repoRoot: REPO });
    expect(v1.disclosure.sourceRevision).toBe("v1");
    expect(v2.disclosure.sourceRevision).toBe("v2");
    expect(v1.disclosure.contentDigest).not.toBe(v2.disclosure.contentDigest);
  });

  it("10. source correction — supersession link preserved", () => {
    const prior = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/revision-v1.json`,
      sourceId: "src-cvr-synthetic",
      seed: "m1-corr-1",
    }, { repoRoot: REPO });
    const corr = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/revision-v2-correction.json`,
      sourceId: "src-cvr-synthetic",
      supersedesDisclosureId: prior.disclosure.disclosureId,
      correctionStatus: "corrected",
      seed: "m1-corr-2",
    }, { repoRoot: REPO });
    expect(corr.disclosure.supersedesDisclosureId).toBe(
      prior.disclosure.disclosureId,
    );
    expect(corr.disclosure.correctionStatus).toBe("corrected");
  });

  it("11. source retraction — status recorded", () => {
    const prior = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/missing-params.json`,
      sourceId: "src-cvr-synthetic",
      seed: "m1-ret-1",
    }, { repoRoot: REPO });
    // Retraction notice as unavailable correction record
    const ret = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/plain.txt`,
      sourceId: "src-cvr-synthetic",
      supersedesDisclosureId: prior.disclosure.disclosureId,
      correctionStatus: "retracted",
      seed: "m1-ret-2",
    }, { repoRoot: REPO });
    expect(ret.disclosure.correctionStatus).toBe("retracted");
  });

  it("12. malformed metadata — rejected", () => {
    expect(() =>
      ingestResearchArtifact(service, store, caseId, {
        artifactPath: `${FIX}/malformed.json`,
        sourceId: "src-cvr-synthetic",
      }, { repoRoot: REPO }),
    ).toThrow(/malformed/i);
  });

  it("13. invalid reference — path escapes repo", () => {
    expect(() =>
      ingestResearchArtifact(service, store, caseId, {
        artifactPath: "/etc/passwd",
        sourceId: "src-cvr-synthetic",
      }, { repoRoot: REPO }),
    ).toThrow(/escapes|not under allowlisted|INGEST_REJECTED/i);
  });

  it("14. symlink / path traversal — refused", () => {
    const trap = mkdtempSync(path.join(tmpdir(), "cvr-symlink-"));
    const target = path.join(trap, "target.json");
    writeFileSync(target, '{"ok":true}');
    const linkInFix = path.join(REPO, FIX, "symlink-trap.json");
    try {
      symlinkSync(target, linkInFix);
      expect(() =>
        ingestResearchArtifact(service, store, caseId, {
          artifactPath: `${FIX}/symlink-trap.json`,
          sourceId: "src-cvr-synthetic",
        }, { repoRoot: REPO }),
      ).toThrow(/symlink/i);
    } finally {
      try {
        const { unlinkSync } = require("node:fs") as typeof import("node:fs");
        unlinkSync(linkInFix);
      } catch { /* ignore */ }
    }

    expect(() =>
      ingestResearchArtifact(service, store, caseId, {
        artifactPath: "package.json",
        sourceId: "src-cvr-synthetic",
      }, { repoRoot: REPO }),
    ).toThrow(/allowlisted|INGEST_REJECTED/i);
  });

  it("unavailable artifact path sets UNAVAILABLE authenticity", () => {
    const r = ingestResearchArtifact(service, store, caseId, {
      artifactPath: `${FIX}/plain.txt`,
      sourceId: "src-cvr-synthetic",
      unavailable: true,
      seed: "m1-unavail",
    }, { repoRoot: REPO });
    expect(r.disclosure.authenticityAssessment).toBe("UNAVAILABLE");
    expect(r.disclosure.retrievalStatus).toBe("unavailable");
  });
});

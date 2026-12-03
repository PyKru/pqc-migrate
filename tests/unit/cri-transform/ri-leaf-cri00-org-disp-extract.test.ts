import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP,
  CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE,
  CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS,
  CRI_00_ORG_DISP_NON_CLAIMS,
  CRI_00_HANDOFF_SUBMISSION_STATUS,
  buildCri00OrgDispositionScaffoldingEvidence,
  cri00OrgDispositionScaffoldingDigest,
  assertCri00OrgDispositionScaffoldingEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildCri00OrgDispositionScaffoldingEvidence as fromCri,
  cri00OrgDispositionScaffoldingDigest as digestFromCri,
  CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS as statusFromCri,
  assertCri00OrgDispositionScaffoldingEvidenceConsistent as assertFromCri,
} from "../../../cri/cri-00-org-disposition-scaffolding";
import {
  buildCri00OrgDispositionScaffoldingEvidence as fromLeaf,
  cri00OrgDispositionScaffoldingDigest as digestFromLeaf,
} from "../../../capabilities/ri/cri-00-org-disposition-scaffolding";
import {
  CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE, () => {
  it("records a reversible cri-00-org-disposition-scaffolding leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.moduleId).toBe(
      "cri-00-org-disposition-scaffolding",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.fromPath).toBe(
      "cri/cri-00-org-disposition-scaffolding.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.toPath).toBe(
      "capabilities/ri/cri-00-org-disposition-scaffolding.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.movesPerformed).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.reversible).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.expandsCri0102AssuranceClaims,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/cri-00-org-disposition-scaffolding.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "cri/cri-00-org-disposition-scaffolding.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(
      /export function buildCri00OrgDispositionScaffoldingEvidence/,
    );
    expect(leafSrc).toMatch(/from ["']\.\/cri-00-residual-disposition["']/);
    expect(leafSrc).toMatch(/CRI_00_ORG_DISPOSITION_SCAFFOLDING_COMPLETE/);
    expect(oldSrc).not.toMatch(
      /export function buildCri00OrgDispositionScaffoldingEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/cri-00-org-disposition-scaffolding["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and scaffolding-only honesty", () => {
    expect(buildCri00OrgDispositionScaffoldingEvidence).toBe(fromCri);
    expect(buildCri00OrgDispositionScaffoldingEvidence).toBe(fromLeaf);
    expect(cri00OrgDispositionScaffoldingDigest).toBe(digestFromCri);
    expect(cri00OrgDispositionScaffoldingDigest).toBe(digestFromLeaf);
    expect(CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS).toBe(statusFromCri);
    expect(assertCri00OrgDispositionScaffoldingEvidenceConsistent).toBe(
      assertFromCri,
    );

    const evidence = buildCri00OrgDispositionScaffoldingEvidence();
    expect(evidence.scaffoldingStatus).toBe(
      CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS,
    );
    expect(CRI_00_HANDOFF_SUBMISSION_STATUS).toBe("SUBMISSION_UNVERIFIED");
    expect(CRI_00_ORG_DISP_NON_CLAIMS).toEqual(
      expect.arrayContaining([expect.stringMatching(/not_/)]),
    );
    const digest = cri00OrgDispositionScaffoldingDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(
      assertCri00OrgDispositionScaffoldingEvidenceConsistent(process.cwd())
        .digest,
    ).toBe(digest);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B29 tip was 446; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(446);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(12);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

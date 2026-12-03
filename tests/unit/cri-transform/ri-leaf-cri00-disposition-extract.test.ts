import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION,
  CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE,
  CRI_00_RESIDUAL_DISPOSITION_STATUS,
  CRI_00_TRACKING_STATUS,
  CRI_00_NON_CLAIMS,
  buildCri00ResidualDispositionEvidence,
  cri00ResidualDispositionDigest,
  assertCri00DispositionEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildCri00ResidualDispositionEvidence as fromCri,
  cri00ResidualDispositionDigest as digestFromCri,
  CRI_00_RESIDUAL_DISPOSITION_STATUS as statusFromCri,
  assertCri00DispositionEvidenceConsistent as assertFromCri,
} from "../../../cri/cri-00-residual-disposition";
import {
  buildCri00ResidualDispositionEvidence as fromLeaf,
  cri00ResidualDispositionDigest as digestFromLeaf,
} from "../../../capabilities/ri/cri-00-residual-disposition";
import {
  CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE, () => {
  it("records a reversible cri-00-residual-disposition leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.moduleId).toBe(
      "cri-00-residual-disposition",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.fromPath).toBe(
      "cri/cri-00-residual-disposition.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.toPath).toBe(
      "capabilities/ri/cri-00-residual-disposition.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.movesPerformed).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.reversible).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.expandsCri0102AssuranceClaims,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/cri-00-residual-disposition.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "cri/cri-00-residual-disposition.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(
      /export function buildCri00ResidualDispositionEvidence/,
    );
    expect(leafSrc).toMatch(/CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE/);
    expect(oldSrc).not.toMatch(
      /export function buildCri00ResidualDispositionEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/cri-00-residual-disposition["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and EXTERNAL_HOLD honesty", () => {
    expect(buildCri00ResidualDispositionEvidence).toBe(fromCri);
    expect(buildCri00ResidualDispositionEvidence).toBe(fromLeaf);
    expect(cri00ResidualDispositionDigest).toBe(digestFromCri);
    expect(cri00ResidualDispositionDigest).toBe(digestFromLeaf);
    expect(CRI_00_RESIDUAL_DISPOSITION_STATUS).toBe(statusFromCri);
    expect(assertCri00DispositionEvidenceConsistent).toBe(assertFromCri);

    const evidence = buildCri00ResidualDispositionEvidence();
    expect(evidence.residualDispositionStatus).toBe(
      CRI_00_RESIDUAL_DISPOSITION_STATUS,
    );
    expect(CRI_00_RESIDUAL_DISPOSITION_STATUS).toBe(
      "CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE",
    );
    expect(CRI_00_TRACKING_STATUS).toBe(
      "CRI_00_AWAITING_EXTERNAL_ORGANIZATIONAL_DECISION",
    );
    expect(CRI_00_NON_CLAIMS).toEqual(expect.arrayContaining([
      expect.stringMatching(/not_/),
    ]));
    const digest = cri00ResidualDispositionDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(
      assertCri00DispositionEvidenceConsistent(process.cwd()).digest,
    ).toBe(digest);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B28 tip was 444; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(444);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(11);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

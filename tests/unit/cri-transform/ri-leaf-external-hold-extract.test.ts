import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD,
  CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE,
  EXTERNAL_HOLD_SCAFFOLDING_STATUS,
  EXTERNAL_HOLD_SELF_CHECK,
  EXTERNAL_HOLD_NON_CLAIMS,
  buildExternalHoldScaffoldingEvidence,
  externalHoldScaffoldingDigest,
  assertExternalHoldScaffoldingEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildExternalHoldScaffoldingEvidence as fromCri,
  externalHoldScaffoldingDigest as digestFromCri,
  EXTERNAL_HOLD_SCAFFOLDING_STATUS as statusFromCri,
  assertExternalHoldScaffoldingEvidenceConsistent as assertFromCri,
} from "../../../cri/external-hold-scaffolding";
import {
  buildExternalHoldScaffoldingEvidence as fromLeaf,
  externalHoldScaffoldingDigest as digestFromLeaf,
} from "../../../capabilities/ri/external-hold-scaffolding";
import {
  CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE, () => {
  it("records a reversible external-hold-scaffolding leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.moduleId).toBe(
      "external-hold-scaffolding",
    );
    expect(CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.fromPath).toBe(
      "cri/external-hold-scaffolding.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.toPath).toBe(
      "capabilities/ri/external-hold-scaffolding.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.movesPerformed).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.reversible).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.expandsCri0102AssuranceClaims,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/external-hold-scaffolding.ts",
    );
    const oldPath = path.join(process.cwd(), "cri/external-hold-scaffolding.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(
      /export function buildExternalHoldScaffoldingEvidence/,
    );
    expect(leafSrc).toMatch(/EXTERNAL_HOLD/);
    expect(oldSrc).not.toMatch(
      /export function buildExternalHoldScaffoldingEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/external-hold-scaffolding["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and hold honesty", () => {
    expect(buildExternalHoldScaffoldingEvidence).toBe(fromCri);
    expect(buildExternalHoldScaffoldingEvidence).toBe(fromLeaf);
    expect(externalHoldScaffoldingDigest).toBe(digestFromCri);
    expect(externalHoldScaffoldingDigest).toBe(digestFromLeaf);
    expect(EXTERNAL_HOLD_SCAFFOLDING_STATUS).toBe(statusFromCri);
    expect(assertExternalHoldScaffoldingEvidenceConsistent).toBe(assertFromCri);

    const evidence = buildExternalHoldScaffoldingEvidence();
    expect(evidence.scaffoldingStatus).toBe(EXTERNAL_HOLD_SCAFFOLDING_STATUS);
    expect(EXTERNAL_HOLD_SELF_CHECK).toBe("NOT APPROVED");
    expect(EXTERNAL_HOLD_NON_CLAIMS).toEqual(
      expect.arrayContaining([expect.stringMatching(/not_/)]),
    );
    const digest = externalHoldScaffoldingDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(
      assertExternalHoldScaffoldingEvidenceConsistent(process.cwd()).digest,
    ).toBe(digest);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B31 tip was 450; later leaf extracts may add more cross-package edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(450);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(14);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

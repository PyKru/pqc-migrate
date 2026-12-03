import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_CLASSIFICATION,
  CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE,
  evaluateStructureConsistency,
  consistencyBlocksTrusted,
} from "../../../capabilities/ri";
import {
  evaluateStructureConsistency as fromCri,
  consistencyBlocksTrusted as blocksFromCri,
} from "../../../cri/classification-consistency";
import {
  evaluateStructureConsistency as fromLeaf,
  consistencyBlocksTrusted as blocksFromLeaf,
} from "../../../capabilities/ri/classification-consistency";
import {
  CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE, () => {
  it("records a reversible classification-consistency leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_CLASSIFICATION.moduleId).toBe(
      "classification-consistency",
    );
    expect(CRI_RI_LEAF_EXTRACT_CLASSIFICATION.fromPath).toBe(
      "cri/classification-consistency.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CLASSIFICATION.toPath).toBe(
      "capabilities/ri/classification-consistency.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_CLASSIFICATION.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_CLASSIFICATION.movesPerformed).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_CLASSIFICATION.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_CLASSIFICATION.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_CLASSIFICATION.reversible).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_CLASSIFICATION.expandsCri0102AssuranceClaims,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/classification-consistency.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "cri/classification-consistency.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function evaluateStructureConsistency/);
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/cri\/types["']/);
    expect(oldSrc).not.toMatch(/export function evaluateStructureConsistency/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/classification-consistency["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same function identity and consistency outcomes", () => {
    expect(evaluateStructureConsistency).toBe(fromCri);
    expect(evaluateStructureConsistency).toBe(fromLeaf);
    expect(consistencyBlocksTrusted).toBe(blocksFromCri);
    expect(consistencyBlocksTrusted).toBe(blocksFromLeaf);

    const missing = evaluateStructureConsistency({});
    expect(missing.outcome).toBe("INSUFFICIENT_INFORMATION");
    expect(missing.blocksTrustedConclusions).toBe(true);
    expect(consistencyBlocksTrusted("CONTRADICTORY")).toBe(true);
    expect(consistencyBlocksTrusted("CONSISTENT")).toBe(false);

    const unstructured = evaluateStructureConsistency({
      parameterSet: {
        id: "ps-1",
        structureClass: "UNSTRUCTURED_LATTICE",
      } as never,
    });
    expect(unstructured.outcome).toBe("CONSISTENT");
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B22 tip was 432; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(432);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(5);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

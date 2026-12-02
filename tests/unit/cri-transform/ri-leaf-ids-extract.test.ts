import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_IDS,
  CRI_TRANSFORM_RI_LEAF_IDS_SLICE,
  newSrmId,
  deterministicToken,
  contentSha256,
  digestCanonical,
  parameterTupleHash,
} from "../../../capabilities/ri";
import {
  newSrmId as fromCriPath,
  deterministicToken as tokenFromCri,
  contentSha256 as shaFromCri,
  digestCanonical as digestFromCri,
  parameterTupleHash as tupleFromCri,
} from "../../../cri/ids";
import {
  newSrmId as fromLeafPath,
  deterministicToken as tokenFromLeaf,
} from "../../../capabilities/ri/ids";
import {
  CRI_TRANSFORM_RI_LEAF_IDS_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_IDS_SLICE, () => {
  it("records a reversible ids leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_IDS_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_IDS.moduleId).toBe("ids");
    expect(CRI_RI_LEAF_EXTRACT_IDS.fromPath).toBe("cri/ids.ts");
    expect(CRI_RI_LEAF_EXTRACT_IDS.toPath).toBe("capabilities/ri/ids.ts");
    expect(CRI_RI_LEAF_EXTRACT_IDS.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_IDS.movesPerformed).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_IDS.compatibilityReExportAtOldPath).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_IDS.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_IDS.reversible).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_IDS.expandsCri0102AssuranceClaims).toBe(false);
  });

  it("hosts SoT under capabilities/ri/ids and keeps cri/ids as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/ri/ids.ts");
    const oldPath = path.join(process.cwd(), "cri/ids.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function newSrmId/);
    expect(leafSrc).toMatch(/export function deterministicToken/);
    expect(oldSrc).not.toMatch(/export function newSrmId/);
    expect(oldSrc).toMatch(/from ["']\.\.\/capabilities\/ri\/ids["']/);
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same function identity across old path, leaf, and façade", () => {
    expect(newSrmId).toBe(fromCriPath);
    expect(newSrmId).toBe(fromLeafPath);
    expect(deterministicToken).toBe(tokenFromCri);
    expect(deterministicToken).toBe(tokenFromLeaf);
    expect(contentSha256).toBe(shaFromCri);
    expect(digestCanonical).toBe(digestFromCri);
    expect(parameterTupleHash).toBe(tupleFromCri);

    const id = newSrmId("claim", { seed: "b19-leaf" });
    expect(id).toMatch(/^srm-rcl-/);
    expect(id).toBe(fromCriPath("claim", { seed: "b19-leaf" }));
    expect(deterministicToken("b19-leaf")).toHaveLength(32);
    expect(contentSha256("hello")).toHaveLength(64);
    expect(
      parameterTupleHash({
        algorithmFamilyId: "af",
        publishedName: "ML-KEM-768",
      }),
    ).toHaveLength(64);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B19 tip was 425; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(425);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(2);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_TYPES,
  CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE,
  CVR_DOMAIN_SCHEMA_VERSION,
  CVR_DOMAIN_PACKAGE_VERSION,
} from "../../../capabilities/assurance";
import {
  CVR_DOMAIN_SCHEMA_VERSION as SchemaFromCvr,
  CVR_DOMAIN_PACKAGE_VERSION as PkgFromCvr,
} from "../../../cvr/types";
import type {
  CvrCaseState as StateFromCvr,
  CvrCaseAggregate as AggFromCvr,
} from "../../../cvr/types";
import {
  CVR_DOMAIN_SCHEMA_VERSION as SchemaFromLeaf,
  CVR_DOMAIN_PACKAGE_VERSION as PkgFromLeaf,
} from "../../../capabilities/assurance/types";
import type {
  CvrCaseState as StateFromLeaf,
  CvrCaseAggregate as AggFromLeaf,
} from "../../../capabilities/assurance/types";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE, () => {
  it("records a reversible Assurance types leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.moduleId).toBe("types");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.fromPath).toBe("cvr/types.ts");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.toPath).toBe(
      "capabilities/assurance/types.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.movesPerformed).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_TYPES.rewritesAssuranceVerdicts).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/assurance/types.ts");
    const oldPath = path.join(process.cwd(), "cvr/types.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export const CVR_DOMAIN_SCHEMA_VERSION/);
    expect(leafSrc).toMatch(/export interface CvrCaseAggregate/);
    expect(oldSrc).not.toMatch(/export interface CvrCaseAggregate/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/types["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same schema constants and type surface", () => {
    expect(CVR_DOMAIN_SCHEMA_VERSION).toBe(SchemaFromCvr);
    expect(CVR_DOMAIN_SCHEMA_VERSION).toBe(SchemaFromLeaf);
    expect(CVR_DOMAIN_PACKAGE_VERSION).toBe(PkgFromCvr);
    expect(CVR_DOMAIN_PACKAGE_VERSION).toBe(PkgFromLeaf);
    expect(CVR_DOMAIN_SCHEMA_VERSION).toBe("1.0.0");
    expect(CVR_DOMAIN_PACKAGE_VERSION).toBe("0.1.0");

    type _StateCheck = StateFromCvr extends StateFromLeaf
      ? StateFromLeaf extends StateFromCvr
        ? true
        : never
      : never;
    const stateOk: _StateCheck = true;
    expect(stateOk).toBe(true);

    type _AggCheck = AggFromCvr extends AggFromLeaf
      ? AggFromLeaf extends AggFromCvr
        ? true
        : never
      : never;
    const aggOk: _AggCheck = true;
    expect(aggOk).toBe(true);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B58 tip was 504; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(504);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(5);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

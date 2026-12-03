import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_ERRORS,
  CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE,
  CvrDomainError,
} from "../../../capabilities/assurance";
import {
  CvrDomainError as ErrorFromCvr,
  type CvrErrorCode as CodeFromCvr,
} from "../../../cvr/errors";
import {
  CvrDomainError as ErrorFromLeaf,
  type CvrErrorCode as CodeFromLeaf,
} from "../../../capabilities/assurance/errors";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE, () => {
  it("records a reversible Assurance errors leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.moduleId).toBe("errors");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.fromPath).toBe("cvr/errors.ts");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.toPath).toBe(
      "capabilities/assurance/errors.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.movesPerformed).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.rewritesAssuranceVerdicts).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/assurance/errors.ts");
    const oldPath = path.join(process.cwd(), "cvr/errors.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export class CvrDomainError/);
    expect(leafSrc).toMatch(/export type CvrErrorCode/);
    expect(oldSrc).not.toMatch(/export class CvrDomainError/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/errors["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(CvrDomainError).toBe(ErrorFromCvr);
    expect(CvrDomainError).toBe(ErrorFromLeaf);

    type _CodeCheck = CodeFromCvr extends CodeFromLeaf
      ? CodeFromLeaf extends CodeFromCvr
        ? true
        : never
      : never;
    const codeOk: _CodeCheck = true;
    expect(codeOk).toBe(true);

    const err = new CvrDomainError("INVALID_TRANSITION", "no silent jump");
    expect(err.code).toBe("INVALID_TRANSITION");
    expect(err.name).toBe("CvrDomainError");
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B55 tip was 500; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(500);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

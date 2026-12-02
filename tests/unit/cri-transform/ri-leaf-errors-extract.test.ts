import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT,
  CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE,
  CriDomainError,
} from "../../../capabilities/ri";
import type { CriErrorCode } from "../../../capabilities/ri";
import { CriDomainError as fromCriPath } from "../../../cri/errors";
import { CriDomainError as fromLeafPath } from "../../../capabilities/ri/errors";
import {
  CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE, () => {
  it("records a reversible single-leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT.moduleId).toBe("errors");
    expect(CRI_RI_LEAF_EXTRACT.fromPath).toBe("cri/errors.ts");
    expect(CRI_RI_LEAF_EXTRACT.toPath).toBe("capabilities/ri/errors.ts");
    expect(CRI_RI_LEAF_EXTRACT.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT.movesPerformed).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT.compatibilityReExportAtOldPath).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT.reversible).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT.expandsCri0102AssuranceClaims).toBe(false);
  });

  it("hosts SoT under capabilities/ri/errors and keeps cri/errors as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/ri/errors.ts");
    const oldPath = path.join(process.cwd(), "cri/errors.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export class CriDomainError/);
    expect(oldSrc).not.toMatch(/export class CriDomainError/);
    expect(oldSrc).toMatch(/from ["']\.\.\/capabilities\/ri\/errors["']/);
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same class identity across old path, leaf, and façade", () => {
    expect(CriDomainError).toBe(fromCriPath);
    expect(CriDomainError).toBe(fromLeafPath);
    const err = new CriDomainError("NOT_FOUND", "missing claim", { id: "x" });
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(fromCriPath);
    expect(err.code).toBe("NOT_FOUND");
    expect(err.message).toBe("missing claim");
    expect(err.details).toEqual({ id: "x" });
    expect(err.name).toBe("CriDomainError");
    const codes: CriErrorCode[] = [
      "INVALID_ARGUMENT",
      "NOT_FOUND",
      "INGEST_REJECTED",
      "INTEGRITY_FAILED",
      "LIFECYCLE_VIOLATION",
      "PROMOTION_REFUSED",
      "CORRUPT_STORE",
      "AUTHORIZATION_DENIED",
    ];
    expect(codes).toHaveLength(8);
  });

  it("records cri→capabilities compat edge without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B18 tip was 423; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(423);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

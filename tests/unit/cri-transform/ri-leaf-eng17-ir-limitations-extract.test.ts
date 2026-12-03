import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS,
  CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE,
  ENG17_IR_LIMITATIONS_HONESTY_STATUS,
  ENG17_IR_NON_CLAIMS,
  buildEng17IrLimitationsEvidence,
  eng17IrLimitationsDigest,
  assertEng17IrLimitationsEvidenceConsistent,
} from "../../../capabilities/ri";
import {
  buildEng17IrLimitationsEvidence as fromCri,
  eng17IrLimitationsDigest as digestFromCri,
  ENG17_IR_LIMITATIONS_HONESTY_STATUS as statusFromCri,
  assertEng17IrLimitationsEvidenceConsistent as assertFromCri,
} from "../../../cri/eng17-ir-limitations";
import {
  buildEng17IrLimitationsEvidence as fromLeaf,
  eng17IrLimitationsDigest as digestFromLeaf,
} from "../../../capabilities/ri/eng17-ir-limitations";
import {
  CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE, () => {
  it("records a reversible eng17-ir-limitations leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE).toBe(fromScanner);
    expect(CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.moduleId).toBe(
      "eng17-ir-limitations",
    );
    expect(CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.fromPath).toBe(
      "cri/eng17-ir-limitations.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.toPath).toBe(
      "capabilities/ri/eng17-ir-limitations.ts",
    );
    expect(CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.status).toBe("LEAF_EXTRACT");
    expect(CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.movesPerformed).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.massMove).toBe(false);
    expect(CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.reversible).toBe(true);
    expect(
      CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.expandsCri0102AssuranceClaims,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/ri and keeps cri path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/ri/eng17-ir-limitations.ts",
    );
    const oldPath = path.join(process.cwd(), "cri/eng17-ir-limitations.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildEng17IrLimitationsEvidence/);
    expect(leafSrc).toMatch(/not_phase_3_authorized/);
    expect(leafSrc).toMatch(
      /from ["']\.\/controlled-pilot-acceptance["']/,
    );
    expect(oldSrc).not.toMatch(
      /export function buildEng17IrLimitationsEvidence/,
    );
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/ri\/eng17-ir-limitations["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and assessment-only non-claims", () => {
    expect(buildEng17IrLimitationsEvidence).toBe(fromCri);
    expect(buildEng17IrLimitationsEvidence).toBe(fromLeaf);
    expect(eng17IrLimitationsDigest).toBe(digestFromCri);
    expect(eng17IrLimitationsDigest).toBe(digestFromLeaf);
    expect(ENG17_IR_LIMITATIONS_HONESTY_STATUS).toBe(statusFromCri);
    expect(assertEng17IrLimitationsEvidenceConsistent).toBe(assertFromCri);

    const evidence = buildEng17IrLimitationsEvidence();
    expect(evidence.honestyStatus).toBe(ENG17_IR_LIMITATIONS_HONESTY_STATUS);
    expect(ENG17_IR_NON_CLAIMS).toContain("not_phase_3_authorized");
    expect(ENG17_IR_NON_CLAIMS).toContain("not_bench_workloads_authorized");
    expect(ENG17_IR_NON_CLAIMS).toContain("not_self_approved");
    expect(evidence.ownersInventedCount).toBe(0);
    const digest = eng17IrLimitationsDigest(evidence);
    expect(digest).toHaveLength(64);
    expect(
      assertEng17IrLimitationsEvidenceConsistent(process.cwd()).digest,
    ).toBe(digest);
  });

  it("records cri→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B24 tip was 436; later leaf extracts may add more cri→capabilities edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(436);
    const criCap = result.edgeCounts.find(
      (e) => e.from === "cri" && e.to === "capabilities",
    );
    expect(criCap?.count).toBeGreaterThanOrEqual(7);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});

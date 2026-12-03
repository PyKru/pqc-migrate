import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS,
  CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE,
  assertNoSupersessionCycles,
  assertStatePrerequisites,
  assertAggregateInvariants,
  CvrDomainError,
} from "../../../capabilities/assurance";
import {
  assertNoSupersessionCycles as FromCvr,
  assertStatePrerequisites as StateFromCvr,
  assertAggregateInvariants as AggFromCvr,
} from "../../../cvr/invariants";
import {
  assertNoSupersessionCycles as FromLeaf,
  assertAggregateInvariants as AggFromLeaf,
} from "../../../capabilities/assurance/invariants";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE, () => {
  it("records a reversible Assurance invariants leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.moduleId).toBe("invariants");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.fromPath).toBe(
      "cvr/invariants.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.toPath).toBe(
      "capabilities/assurance/invariants.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.movesPerformed).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.weakensIdentityAuth).toBe(
      false,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.rewritesAssuranceVerdicts,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/assurance/invariants.ts",
    );
    const oldPath = path.join(process.cwd(), "cvr/invariants.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function assertAggregateInvariants/);
    expect(leafSrc).toMatch(/export function assertNoSupersessionCycles/);
    expect(oldSrc).not.toMatch(/export function assertAggregateInvariants/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/invariants["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(assertNoSupersessionCycles).toBe(FromCvr);
    expect(assertNoSupersessionCycles).toBe(FromLeaf);
    expect(assertStatePrerequisites).toBe(StateFromCvr);
    expect(assertAggregateInvariants).toBe(AggFromCvr);
    expect(assertAggregateInvariants).toBe(AggFromLeaf);

    expect(() =>
      assertNoSupersessionCycles(
        [
          { id: "a", supersedes: "b" },
          { id: "b", supersedes: "a" },
        ],
        "test",
      ),
    ).toThrow(CvrDomainError);
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B61 tip was 507; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(507);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(9);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

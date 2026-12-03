import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_VALIDATION,
  CRI_TRANSFORM_PQM_LEAF_VALIDATION_SLICE,
  roundTripProof,
} from "../../../capabilities/pqc_migration";
import { roundTripProof as proofFromMigration } from "../../../migration/validation";
import { roundTripProof as proofFromLeaf } from "../../../capabilities/pqc_migration/validation";
import { createHybridKeyring } from "../../../core/crypto";
import {
  CRI_TRANSFORM_PQM_LEAF_VALIDATION_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_VALIDATION_SLICE, () => {
  it("records a reversible PQM validation leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_VALIDATION_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.moduleId).toBe("validation");
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.fromPath).toBe(
      "migration/validation/index.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.toPath).toBe(
      "capabilities/pqc_migration/validation.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_VALIDATION.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_VALIDATION.proofImpliesCutover).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_VALIDATION.proofAuthorizesProductionMigration,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/validation.ts",
    );
    const oldPath = path.join(process.cwd(), "migration/validation/index.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function roundTripProof/);
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/core\/crypto["']/);
    expect(oldSrc).not.toMatch(/from ["']\.\.\/\.\.\/core\/crypto["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/validation["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
    // Expanded suite stays under migration/validation (not this leaf).
    expect(
      fs.existsSync(
        path.join(process.cwd(), "migration/validation/suite.ts"),
      ),
    ).toBe(true);
  });

  it("preserves before/after behavior: same identity and proof honesty", () => {
    expect(roundTripProof).toBe(proofFromMigration);
    expect(roundTripProof).toBe(proofFromLeaf);

    const proof = roundTripProof(createHybridKeyring(), "hybrid-dual", "b50");
    expect(proof.ok).toBe(true);
    expect(proof.recovered).toBe("b50");
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B50 tip was 490; later PQM leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(490);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(8);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

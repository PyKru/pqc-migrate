import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE,
  CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE,
  matchOrganizationalAssets,
} from "../../../capabilities/assurance";
import { matchOrganizationalAssets as FromCvr } from "../../../cvr/organizational-exposure";
import { matchOrganizationalAssets as FromCvrMatch } from "../../../cvr/organizational-exposure/match";
import { matchOrganizationalAssets as FromLeaf } from "../../../capabilities/assurance/organizational-exposure";
import type { OrgAssetInput } from "../../../capabilities/assurance/organizational-exposure/types";
import type { OrgAssetInput as OrgFromCvr } from "../../../cvr/organizational-exposure/types";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE, () => {
  it("records a reversible Assurance organizational-exposure directory extract with compat barrel metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE).toBe(
      fromScanner,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.moduleId).toBe(
      "organizational-exposure",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.fromPath).toBe(
      "cvr/organizational-exposure/",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.toPath).toBe(
      "capabilities/assurance/organizational-exposure/",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.movesPerformed,
    ).toBe(true);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.massMove).toBe(
      false,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.directoryExtract,
    ).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.reversible).toBe(
      true,
    );
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.weakensEvidenceIsolation,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.weakensIdentityAuth,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.rewritesAssuranceVerdicts,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.expandsPhase3ProductScope,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.reopensCri00ExternalHold,
    ).toBe(false);
    expect(
      CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.inventsAcceptedRiskOwners,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin compat barrel", () => {
    const leafDir = path.join(
      process.cwd(),
      "capabilities/assurance/organizational-exposure",
    );
    const oldDir = path.join(process.cwd(), "cvr/organizational-exposure");
    for (const name of ["index.ts", "types.ts", "match.ts"]) {
      expect(fs.existsSync(path.join(leafDir, name))).toBe(true);
      expect(fs.existsSync(path.join(oldDir, name))).toBe(true);
    }
    const leafMatch = fs.readFileSync(path.join(leafDir, "match.ts"), "utf8");
    const oldMatch = fs.readFileSync(path.join(oldDir, "match.ts"), "utf8");
    const oldIndex = fs.readFileSync(path.join(oldDir, "index.ts"), "utf8");
    const oldTypes = fs.readFileSync(path.join(oldDir, "types.ts"), "utf8");
    expect(leafMatch).toMatch(/export function matchOrganizationalAssets/);
    expect(leafMatch).toMatch(/from ["']\.\.\/phase-3-authorization["']/);
    expect(oldMatch).not.toMatch(/export function matchOrganizationalAssets/);
    expect(oldMatch).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/organizational-exposure\/match["']/,
    );
    expect(oldMatch).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(/Compatibility re-export/);
    expect(oldIndex).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/organizational-exposure["']/,
    );
    expect(oldTypes).toMatch(/Compatibility re-export/);
    expect(oldTypes).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/assurance\/organizational-exposure\/types["']/,
    );
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(matchOrganizationalAssets).toBe(FromCvr);
    expect(matchOrganizationalAssets).toBe(FromCvrMatch);
    expect(matchOrganizationalAssets).toBe(FromLeaf);
    const sample: OrgAssetInput = {
      assetId: "a1",
      inventoryTrust: "SYNTHETIC_FIXTURE",
    };
    const sampleFromCvr: OrgFromCvr = sample;
    expect(sampleFromCvr.inventoryTrust).toBe("SYNTHETIC_FIXTURE");
    expect(typeof matchOrganizationalAssets).toBe("function");
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B70 tip was 520; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(520);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(24);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

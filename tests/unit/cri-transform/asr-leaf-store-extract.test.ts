import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_ASSURANCE_LEAF_EXTRACT_STORE,
  CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE,
  CvrCaseStore,
} from "../../../capabilities/assurance";
import { CvrCaseStore as FromCvr } from "../../../cvr/store";
import { CvrCaseStore as FromLeaf } from "../../../capabilities/assurance/store";
import type {
  CvrStoreManifest as ManifestFromCvr,
  PersistedCaseEnvelope as EnvFromCvr,
} from "../../../cvr/store";
import type {
  CvrStoreManifest as ManifestFromLeaf,
  PersistedCaseEnvelope as EnvFromLeaf,
} from "../../../capabilities/assurance/store";
import {
  CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE, () => {
  it("records a reversible Assurance store leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE).toBe(fromScanner);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.moduleId).toBe("store");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.fromPath).toBe("cvr/store.ts");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.toPath).toBe(
      "capabilities/assurance/store.ts",
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.status).toBe("LEAF_EXTRACT");
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.movesPerformed).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.massMove).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.reversible).toBe(true);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.weakensEvidenceIsolation).toBe(
      false,
    );
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.weakensIdentityAuth).toBe(false);
    expect(CRI_ASSURANCE_LEAF_EXTRACT_STORE.rewritesAssuranceVerdicts).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/assurance and keeps cvr path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/assurance/store.ts");
    const oldPath = path.join(process.cwd(), "cvr/store.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export class CvrCaseStore/);
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/migration\/assurance\/paths["']/);
    expect(oldSrc).not.toMatch(/export class CvrCaseStore/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/assurance\/store["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and honesty", () => {
    expect(CvrCaseStore).toBe(FromCvr);
    expect(CvrCaseStore).toBe(FromLeaf);

    type _ManifestCheck = ManifestFromCvr extends ManifestFromLeaf
      ? ManifestFromLeaf extends ManifestFromCvr
        ? true
        : never
      : never;
    const manifestOk: _ManifestCheck = true;
    expect(manifestOk).toBe(true);

    type _EnvCheck = EnvFromCvr extends EnvFromLeaf
      ? EnvFromLeaf extends EnvFromCvr
        ? true
        : never
      : never;
    const envOk: _EnvCheck = true;
    expect(envOk).toBe(true);

    expect(typeof CvrCaseStore).toBe("function");
  });

  it("records cvr→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B62 tip was 509; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(509);
    const cvrCap = result.edgeCounts.find(
      (e) => e.from === "cvr" && e.to === "capabilities",
    );
    expect((cvrCap?.count ?? 0)).toBeGreaterThanOrEqual(10);
    const capMig = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "migration",
    );
    expect((capMig?.count ?? 0)).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});

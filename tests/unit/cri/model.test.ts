/**
 * CRI-ENGINEERING-01 — versioned research data model unit tests.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CATALOG_SEEDS,
  createCriStore,
  parameterTupleHash,
  registerParameterSet,
} from "../../../cri";

describe("CRI shared research model", () => {
  it("seeds versioned catalog entities with stable ids", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-model-"));
    const store = createCriStore(dir);
    const s = store.get();
    expect(s.foundations[CATALOG_SEEDS.foundationLattice].name).toMatch(/Lattice/i);
    expect(s.foundations[CATALOG_SEEDS.foundationLattice].classCode).toBe("LATTICE");
    expect(s.parameterSets[CATALOG_SEEDS.ps512].algebraicStructureId).toBe(
      CATALOG_SEEDS.asMlKem512,
    );
    expect(s.algebraicStructures[CATALOG_SEEDS.asMlKem512].moduleRank).toBe(2);
    expect(s.problemFamilies[CATALOG_SEEDS.pfModuleLwe].name).toBe("Module-LWE");
    expect(s.algorithmFamilies[CATALOG_SEEDS.afMlKem].name).toBe("ML-KEM");
    expect(s.parameterSets[CATALOG_SEEDS.ps512].publishedName).toBe("ML-KEM-512");
    expect(s.parameterSets[CATALOG_SEEDS.ps768].paramTupleHash).not.toBe(
      s.parameterSets[CATALOG_SEEDS.ps512].paramTupleHash,
    );
    expect(s.attackModels[CATALOG_SEEDS.amClassicalAsymp].asymptotic).toBe(true);
    expect(s.assumptions[CATALOG_SEEDS.saModuleLwe].problemFamilyId).toBe(
      CATALOG_SEEDS.pfModuleLwe,
    );
  });

  it("assigns new ParameterSet id when numeric tuple changes", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-model-ps-"));
    const store = createCriStore(dir);
    const a = store.get().parameterSets[CATALOG_SEEDS.ps512];
    const b = registerParameterSet(store, {
      algorithmFamilyId: a.algorithmFamilyId,
      publishedName: a.publishedName,
      problemFamilyId: a.problemFamilyId,
      structureClass: a.structureClass,
      ringDegree: a.ringDegree,
      moduleRank: a.moduleRank,
      modulusQ: "999999",
      seed: "model-ps-changed-q",
    });
    expect(b.id).not.toBe(a.id);
    expect(b.paramTupleHash).not.toBe(a.paramTupleHash);
    expect(
      parameterTupleHash({
        algorithmFamilyId: a.algorithmFamilyId,
        publishedName: a.publishedName,
        ringDegree: a.ringDegree,
        moduleRank: a.moduleRank,
        modulusQ: a.modulusQ,
        errorDistribution: a.errorDistribution,
        structureClass: a.structureClass,
      }),
    ).toBe(a.paramTupleHash);
  });
});

/**
 * CRI-ENGINEERING-06 — mathematical foundation + attack complexity analysis.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CATALOG_SEEDS,
  analyzeAttackComplexity,
  analyzeMathematicalFoundation,
  assessAttack,
  createCriStore,
  extractClaims,
  ingestResearchSource,
  recordComplexityResult,
} from "../../../cri";

const REPO = path.resolve(__dirname, "../../..");

describe("CRI-ENGINEERING-06 foundation analysis", () => {
  it("maps ML-KEM-512 through Module-LWE structured lattice chain", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-fa-"));
    const store = createCriStore(dir);
    const analysis = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: CATALOG_SEEDS.ps512,
    });
    expect(analysis.foundationClassCode).toBe("LATTICE");
    expect(analysis.structureClass).toBe("STRUCTURED_LATTICE");
    expect(analysis.problemFamilyId).toBe(CATALOG_SEEDS.pfModuleLwe);
    expect(analysis.algebraicStructureId).toBe(CATALOG_SEEDS.asMlKem512);
    expect(analysis.securityAssumptionIds).toContain(CATALOG_SEEDS.saModuleLwe);
    expect(analysis.discriminations).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/STRUCTURED_vs_UNSTRUCTURED:STRUCTURED/),
        expect.stringMatching(/MODULE_LWE/),
        expect.stringMatching(/FIXED_RING_DEGREE_VARYING_MODULE_RANK/),
      ]),
    );
    expect(analysis.mappingChain.join(" → ")).toMatch(/MathematicalFoundation/);
    expect(analysis.consistencyOutcome).toBe("CONSISTENT");
    expect(analysis.blocksTrustedConclusions).toBe(false);
  });

  it("does not collapse unstructured LWE into structured Module-LWE", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-fa-u-"));
    const store = createCriStore(dir);
    const analysis = analyzeMathematicalFoundation(store, {
      subjectKind: "algorithmFamily",
      subjectId: CATALOG_SEEDS.afUnstructuredLwe,
    });
    expect(analysis.foundationClassCode).toBe("LATTICE");
    expect(analysis.problemFamilyId).toBe(CATALOG_SEEDS.pfLwe);
    expect(
      analysis.discriminations.some(
        (d) =>
          d === "PROBLEM_FAMILY:MODULE_LWE" ||
          d === "MODULE_LWE_vs_RING_LWE:MODULE_LWE" ||
          d === "MODULE_LWE_vs_LWE:MODULE_LWE",
      ),
    ).toBe(false);
    expect(analysis.discriminations).toContain("PROBLEM_FAMILY:LWE");
  });

  it("flags Ring-LWE claim hint vs Module-LWE binding gap", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-fa-gap-"));
    const store = createCriStore(dir);
    const analysis = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: CATALOG_SEEDS.ps512,
      claimedProblemFamilyHint: "Ring-LWE",
    });
    expect(analysis.gaps.some((g) => /Ring-LWE/i.test(g))).toBe(true);
    expect(analysis.discriminations).toContain(
      "CLAIMED_vs_BOUND_FAMILY:MISMATCH",
    );
  });

  it("seeds full foundation taxonomy class codes", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-tax-"));
    const store = createCriStore(dir);
    const codes = new Set(
      Object.values(store.get().foundations).map((f) => f.classCode),
    );
    for (const c of [
      "LATTICE",
      "IF",
      "EC_DL",
      "CODE",
      "HASH",
      "MQ",
      "ISOGENY",
      "SYM",
      "FF_DL",
    ]) {
      expect(codes.has(c as never)).toBe(true);
    }
  });
});

describe("CRI-ENGINEERING-06 attack complexity analysis", () => {
  function seedClaimWithAttack(dir: string) {
    const store = createCriStore(dir);
    const ingested = ingestResearchSource(store, REPO, {
      artifactPath: "tests/fixtures/cri/module-lwe-subset-claim.json",
      title: "Complexity fixture",
      seed: "cri-eng-06-cx-fixture",
    });
    const { claims } = extractClaims(store, ingested.source.id, [
      {
        title: "Asymptotic quantum improvement (fixture)",
        summary: "Theory-only fixture for complexity analysis",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
        parameterSetIds: [CATALOG_SEEDS.ps512],
        attackModelId: CATALOG_SEEDS.amQuantumAsymp,
        seed: "cri-eng-06-cx-claim",
        dimensions: [
          {
            code: "DIM_ASYMPTOTIC",
            epistemicState: "ASSERTED_UNVERIFIED",
            value: "quasi-polynomial",
          },
        ],
      },
    ]);
    assessAttack(store, {
      claimId: claims[0]!.id,
      attackModelId: CATALOG_SEEDS.amQuantumAsymp,
      asymptotic: {
        asymptoticClass: "quasi-polynomial",
        epistemicState: "ASSERTED_UNVERIFIED",
      },
      quantumResources: {
        qubits: "galactic",
        uncertaintyClass: "HIGH",
        favorableAssumptions: ["favorable quantum architecture"],
        epistemicState: "ASSERTED_UNVERIFIED",
      },
    });
    return { store, claimId: claims[0]!.id };
  }

  it("keeps asymptotic vs concrete and classical vs quantum incomparable", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-cx-"));
    const { store, claimId } = seedClaimWithAttack(dir);
    const analysis = analyzeAttackComplexity(store, { claimId });
    expect(analysis.comparability).toEqual(
      expect.arrayContaining([
        "INCOMPARABLE_ASYMPTOTIC_VS_CONCRETE",
      ]),
    );
    expect(analysis.favorableAssumptions.length).toBeGreaterThan(0);
    expect(analysis.refusedComparisons.length).toBeGreaterThan(0);
    expect(analysis.overallEpistemicState).not.toBe("INDEPENDENTLY_SUPPORTED");
  });

  it("marks conflicting estimates DISPUTED without picking a winner", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-cx-conflict-"));
    const { store, claimId } = seedClaimWithAttack(dir);
    assessAttack(store, {
      claimId,
      attackModelId: CATALOG_SEEDS.amQuantumConcrete,
      quantumResources: {
        qubits: "2^40",
        uncertaintyClass: "MEDIUM",
        favorableAssumptions: [],
        epistemicState: "ASSERTED_UNVERIFIED",
      },
    });
    const analysis = analyzeAttackComplexity(store, {
      claimId,
      conflictingResource: {
        attackModelId: CATALOG_SEEDS.amQuantumConcrete,
        quantumQubits: "2^80",
        sourceLabel: "independent-group-B",
      },
    });
    expect(analysis.comparability).toContain("CONFLICTING_ESTIMATES");
    expect(analysis.conflicts.some((c) => /2\^40/.test(c) && /2\^80/.test(c))).toBe(
      true,
    );
    expect(analysis.overallEpistemicState).toBe("DISPUTED");
    const disputed = Object.values(store.get().complexityResults).filter(
      (c) => c.epistemicState === "DISPUTED",
    );
    expect(disputed.length).toBeGreaterThan(0);
  });

  it("refuses dual asymptotic+concrete ComplexityResult", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-cx-refuse-"));
    const { store, claimId } = seedClaimWithAttack(dir);
    expect(() =>
      recordComplexityResult(store, {
        claimId,
        attackModelId: CATALOG_SEEDS.amClassicalAsymp,
        asymptotic: true,
        concrete: true,
        asymptoticClass: "poly",
        epistemicState: "ASSERTED_UNVERIFIED",
      }),
    ).toThrow(/both asymptotic and concrete/);
  });
});

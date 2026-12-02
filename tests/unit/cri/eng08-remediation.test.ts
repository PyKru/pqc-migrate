/**
 * CRI-ENGINEERING-08 — L-FA1 / L-CX1 remediation adversarial tests.
 */
import { describe, expect, it } from "vitest";
import {
  mkdtempSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CATALOG_SEEDS,
  analyzeAttackComplexity,
  analyzeMathematicalFoundation,
  assessAttack,
  correctParameterStructureBinding,
  createCriStore,
  elevateSourceTrust,
  evaluateApplicability,
  evaluateStructureConsistency,
  extractClaims,
  ingestResearchSource,
  recordAttackResourceAssumptions,
  registerParameterSet,
  resourceAssumptionsComparable,
  CriResearchStore,
} from "../../../cri";
import { withLabIrInt01Override } from "./lab-ir-int-01-override";

const REPO = path.resolve(__dirname, "../../..");

function tmp() {
  return mkdtempSync(path.join(tmpdir(), "cri-eng08-"));
}

describe("L-FA1 classification consistency", () => {
  it("detects contradictory PS↔AlgebraicStructure structureClass", () => {
    const store = createCriStore(tmp());
    const ps = store.get().parameterSets[CATALOG_SEEDS.ps512]!;
    store.mutate((s) => {
      s.parameterSets[ps.id].algebraicStructureId =
        CATALOG_SEEDS.asUnstructuredLwe;
    });
    const analysis = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: ps.id,
    });
    expect(analysis.consistencyOutcome).toBe("CONTRADICTORY");
    expect(analysis.blocksTrustedConclusions).toBe(true);
    expect(analysis.gaps.some((g) => /Contradictory structureClass/i.test(g))).toBe(
      true,
    );
  });

  it("blocks trusted APPLICABLE when PS↔AS is contradictory", () => {
    const dir = tmp();
    const store = createCriStore(dir);
    const artDir = path.join(REPO, ".cri-store", "eng08-fa1-artifacts");
    mkdirSync(artDir, { recursive: true });
    const rel = path.join(".cri-store", "eng08-fa1-artifacts", "a.json");
    writeFileSync(path.join(REPO, rel), JSON.stringify({ eng08: true }));
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: rel,
      title: "fa1",
      seed: "eng08-fa1-src",
    });
    withLabIrInt01Override(() => {
      elevateSourceTrust(store, {
        sourceId: source.id,
        trustClass: "INTEGRITY_VERIFIED",
        rationale: "test",
        acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
      });
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "practical",
        summary: "p",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "eng08-fa1-claim",
        dimensions: [
          {
            code: "DIM_PRACTICAL",
            epistemicState: "INDEPENDENTLY_SUPPORTED",
            assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
            value: "true",
          },
        ],
      },
    ]);
    assessAttack(store, {
      claimId: claims[0]!.id,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      practical: {
        practicalExploitability: true,
        epistemicState: "INDEPENDENTLY_SUPPORTED",
        assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
        rationale: "test",
      },
    });
    // Introduce contradiction after claim bind
    store.mutate((s) => {
      s.parameterSets[CATALOG_SEEDS.ps512].algebraicStructureId =
        CATALOG_SEEDS.asUnstructuredLwe;
    });
    const app = evaluateApplicability(store, {
      claimId: claims[0]!.id,
      targets: [
        {
          assetId: "a",
          parameterSetId: CATALOG_SEEDS.ps512,
          algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        },
      ],
    });
    expect(app.determinations[0]!.verdict).toBe("INSUFFICIENT_EVIDENCE");
    expect(
      app.determinations[0]!.rationale.some((r) =>
        /Classification consistency=CONTRADICTORY/i.test(r),
      ),
    ).toBe(true);
  });

  it("marks incomplete structured PS as INSUFFICIENT_INFORMATION", () => {
    const store = createCriStore(tmp());
    const incomplete = registerParameterSet(store, {
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      publishedName: "ML-KEM-NO-AS",
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      structureClass: "STRUCTURED_LATTICE",
      seed: "eng08-incomplete",
    });
    const a = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: incomplete.id,
    });
    expect(a.consistencyOutcome).toBe("INSUFFICIENT_INFORMATION");
    expect(a.blocksTrustedConclusions).toBe(true);
  });

  it("rejects unsupported structure pairing", () => {
    const store = createCriStore(tmp());
    // Create a CODE_BASED algebraic structure under lattice foundation for probe
    store.mutate((s) => {
      s.algebraicStructures["srm-as-code-probe"] = {
        id: "srm-as-code-probe",
        version: 1,
        name: "code probe",
        foundationId: CATALOG_SEEDS.foundationLattice,
        structureClass: "CODE_BASED",
      };
      s.parameterSets[CATALOG_SEEDS.ps512].algebraicStructureId =
        "srm-as-code-probe";
    });
    const a = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: CATALOG_SEEDS.ps512,
    });
    expect(a.consistencyOutcome).toBe("UNSUPPORTED_CLASSIFICATION");
  });

  it("correctParameterStructureBinding is append-only and refuses contradictory bind", () => {
    const store = createCriStore(tmp());
    const prior = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: CATALOG_SEEDS.ps512,
    });
    expect(prior.consistencyOutcome).toBe("CONSISTENT");

    expect(() =>
      correctParameterStructureBinding(store, {
        parameterSetId: CATALOG_SEEDS.ps512,
        algebraicStructureId: CATALOG_SEEDS.asUnstructuredLwe,
        rationale: "should refuse",
        priorAnalysisId: prior.id,
      }),
    ).toThrow(/Refusing to bind/);

    // Valid correction to sibling structured AS (768 structure onto 512 PS would conflict ranks)
    // First break binding to null via mutate then correct to proper AS
    store.mutate((s) => {
      s.parameterSets[CATALOG_SEEDS.ps512].algebraicStructureId = undefined;
    });
    const broken = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: CATALOG_SEEDS.ps512,
    });
    expect(broken.consistencyOutcome).toBe("INSUFFICIENT_INFORMATION");

    const fixed = correctParameterStructureBinding(store, {
      parameterSetId: CATALOG_SEEDS.ps512,
      algebraicStructureId: CATALOG_SEEDS.asMlKem512,
      rationale: "restore consistent Module-LWE-512 structure",
      priorAnalysisId: broken.id,
    });
    expect(fixed.analysis.consistencyOutcome).toBe("CONSISTENT");
    expect(fixed.analysis.supersedesAnalysisId).toBe(broken.id);
    expect(store.get().corrections[fixed.correctionId]?.kind).toBe(
      "classification_correction",
    );
    // Prior analyses retained
    expect(store.get().foundationAnalyses[prior.id]).toBeTruthy();
    expect(store.get().foundationAnalyses[broken.id]).toBeTruthy();
  });

  it("consistent catalog ML-KEM-512 remains CONSISTENT", () => {
    const store = createCriStore(tmp());
    const a = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: CATALOG_SEEDS.ps512,
    });
    expect(a.consistencyOutcome).toBe("CONSISTENT");
    expect(a.blocksTrustedConclusions).toBe(false);
  });
});

describe("L-CX1 first-class resource assumptions", () => {
  function seedClaim(store: ReturnType<typeof createCriStore>, seed: string) {
    const artDir = path.join(REPO, ".cri-store", "eng08-cx-artifacts");
    mkdirSync(artDir, { recursive: true });
    const rel = path.join(".cri-store", "eng08-cx-artifacts", `${seed}.json`);
    writeFileSync(path.join(REPO, rel), JSON.stringify({ seed }));
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: rel,
      title: seed,
      seed: `${seed}-src`,
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: seed,
        summary: seed,
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: `${seed}-claim`,
        dimensions: [
          {
            code: "DIM_ASYMPTOTIC",
            epistemicState: "ASSERTED_UNVERIFIED",
            value: "quasi-poly",
          },
        ],
      },
    ]);
    return claims[0]!.id;
  }

  it("records hardware/circuit/parallelization as first-class UNKNOWN-safe fields", () => {
    const store = createCriStore(tmp());
    const claimId = seedClaim(store, "cx-fields");
    const ra = recordAttackResourceAssumptions(store, {
      claimId,
      attackModelId: CATALOG_SEEDS.amQuantumConcrete,
      executionModel: "QUANTUM",
      hardwareArchitecture: "surface-code-logical",
      circuitModel: "SURFACE_CODE",
      qubitKind: "LOGICAL",
      parallelizationModel: "SERIAL",
      uncertaintyClass: "HIGH",
      provenanceNotes: ["fixture"],
    });
    expect(ra.memory?.unknown).toBe(true);
    expect(ra.physicalQubits?.unknown).toBe(true);
    expect(ra.parallelizationModel).toBe("SERIAL");
    expect(ra.qubitKind).toBe("LOGICAL");
    expect(ra.circuitModel).toBe("SURFACE_CODE");

    assessAttack(store, {
      claimId,
      attackModelId: CATALOG_SEEDS.amQuantumConcrete,
      asymptotic: {
        asymptoticClass: "quasi-poly",
        epistemicState: "ASSERTED_UNVERIFIED",
      },
      quantumResources: {
        qubits: "2^40 logical",
        uncertaintyClass: "HIGH",
        favorableAssumptions: [],
        epistemicState: "ASSERTED_UNVERIFIED",
      },
      resourceAssumptions: {
        executionModel: "QUANTUM",
        hardwareArchitecture: "surface-code-logical",
        circuitModel: "SURFACE_CODE",
        qubitKind: "LOGICAL",
        parallelizationModel: "SERIAL",
        logicalQubits: { value: "2^40", unit: "logical-qubits" },
        uncertaintyClass: "HIGH",
      },
    });
    const ca = analyzeAttackComplexity(store, { claimId });
    expect(ca.resourceAssumptionIds.length).toBeGreaterThan(0);
    expect(ca.resourceAssumptionSummaries.length).toBeGreaterThan(0);
    expect(ca.comparability).toContain("INCOMPARABLE_ASYMPTOTIC_VS_CONCRETE");
  });

  it("marks logical vs physical qubit estimates incomparable (not ranked)", () => {
    const store = createCriStore(tmp());
    const claimId = seedClaim(store, "cx-qubit-kind");
    const a = recordAttackResourceAssumptions(store, {
      claimId,
      attackModelId: CATALOG_SEEDS.amQuantumConcrete,
      executionModel: "QUANTUM",
      circuitModel: "SURFACE_CODE",
      qubitKind: "LOGICAL",
      parallelizationModel: "SERIAL",
      logicalQubits: { value: "10^6", unit: "logical-qubits" },
      seed: "logical",
    });
    // Second model id path — use favorable model as second attack model
    const b = recordAttackResourceAssumptions(store, {
      claimId,
      attackModelId: CATALOG_SEEDS.amQuantumFavorable,
      executionModel: "QUANTUM",
      circuitModel: "SURFACE_CODE",
      qubitKind: "PHYSICAL",
      parallelizationModel: "SERIAL",
      physicalQubits: { value: "10^9", unit: "physical-qubits" },
      seed: "physical",
    });
    const cmp = resourceAssumptionsComparable(a, b);
    expect(cmp.comparable).toBe(false);
    expect(cmp.reasons.some((r) => /qubitKind/i.test(r))).toBe(true);

    const ca = analyzeAttackComplexity(store, { claimId });
    expect(ca.comparability).toContain("INCOMPARABLE_RESOURCE_ASSUMPTIONS");
    expect(
      ca.refusedComparisons.some((r) => /Refusing to rank/i.test(r)),
    ).toBe(true);
  });

  it("serial vs parallel assumptions are incomparable", () => {
    const a = {
      executionModel: "CLASSICAL" as const,
      hardwareArchitecture: "CPU",
      circuitModel: "NOT_APPLICABLE" as const,
      qubitKind: "UNKNOWN" as const,
      parallelizationModel: "SERIAL" as const,
      hardwareAssumptions: [],
      circuitAssumptions: [],
      gateAssumptions: [],
      errorCorrectionAssumptions: [],
      overheadAssumptions: [],
      uncertaintyClass: "UNKNOWN" as const,
      provenanceNotes: [],
      epistemicState: "ASSERTED_UNVERIFIED" as const,
      id: "a",
      version: 1 as const,
      claimId: "c",
      attackModelId: "m",
      lifecycle: "ACTIVE" as const,
      createdAt: new Date().toISOString(),
    };
    const b = { ...a, id: "b", parallelizationModel: "EMBARRASSINGLY_PARALLEL" as const };
    const cmp = resourceAssumptionsComparable(a, b);
    expect(cmp.comparable).toBe(false);
    expect(cmp.reasons.some((r) => /parallelizationModel/i.test(r))).toBe(true);
  });

  it("resource assumption change invalidates dependent complexity analyses", () => {
    const store = createCriStore(tmp());
    const claimId = seedClaim(store, "cx-invalidate");
    recordAttackResourceAssumptions(store, {
      claimId,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      executionModel: "CLASSICAL",
      parallelizationModel: "SERIAL",
      circuitModel: "NOT_APPLICABLE",
      seed: "v1",
    });
    const ca1 = analyzeAttackComplexity(store, { claimId });
    expect(ca1.lifecycle).toBe("ACTIVE");

    recordAttackResourceAssumptions(store, {
      claimId,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      executionModel: "CLASSICAL",
      parallelizationModel: "EMBARRASSINGLY_PARALLEL",
      circuitModel: "NOT_APPLICABLE",
      seed: "v2",
    });
    expect(store.get().complexityAnalyses[ca1.id]?.lifecycle).toBe("INVALIDATED");
  });

  it("does not invent optimistic defaults for missing memory/time", () => {
    const store = createCriStore(tmp());
    const claimId = seedClaim(store, "cx-defaults");
    const ra = recordAttackResourceAssumptions(store, {
      claimId,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
    });
    expect(ra.memory?.unknown).toBe(true);
    expect(ra.time?.unknown).toBe(true);
    expect(ra.uncertaintyClass).toBe("UNKNOWN");
  });
});

describe("schema migration 1.2 → 1.3", () => {
  it("migrates foundationAnalyses consistency fields and resourceAssumptions map", () => {
    const dir = tmp();
    const legacy = {
      schemaVersion: "cri-srm-1.2.0",
      engineeringSlice: "CRI-ENGINEERING-06",
      updatedAt: new Date().toISOString(),
      foundations: {
        "srm-mf-lattice": {
          id: "srm-mf-lattice",
          version: 1,
          name: "Lattice-based cryptography",
          classCode: "LATTICE",
        },
      },
      algebraicStructures: {},
      problemFamilies: {},
      problems: {},
      assumptions: {},
      algorithmFamilies: {},
      algorithms: {},
      parameterSets: {},
      attackModels: {},
      sources: {},
      claims: {},
      evidence: {},
      evidenceLinks: {},
      complexityResults: {},
      resourceEstimates: {},
      experiments: {},
      practicality: {},
      attackAssessments: {},
      foundationAnalyses: {
        "srm-fa-old": {
          id: "srm-fa-old",
          subjectKind: "parameterSet",
          subjectId: "x",
          securityAssumptionIds: [],
          discriminations: [],
          mappingChain: [],
          gaps: [],
          warnings: [],
          createdAt: new Date().toISOString(),
        },
      },
      complexityAnalyses: {
        "srm-ca-old": {
          id: "srm-ca-old",
          claimId: "c",
          attackModelIds: [],
          favorableAssumptions: [],
          conflicts: [],
          refusedComparisons: [],
          comparability: [],
          overallEpistemicState: "UNKNOWN",
          summary: "old",
          complexityResultIds: [],
          resourceEstimateIds: [],
          createdAt: new Date().toISOString(),
        },
      },
      applicability: {},
      bindings: {},
      corrections: {},
      history: [],
    };
    writeFileSync(path.join(dir, "cri-srm-store.json"), JSON.stringify(legacy));
    const store = new CriResearchStore(dir);
    const s = store.get();
    expect(s.schemaVersion).toBe("cri-srm-1.6.0");
    expect(s.resourceAssumptions).toEqual({});
    expect(s.impactRuns).toEqual({});
    expect(s.impactRecords).toEqual({});
    expect(s.foundationAnalyses["srm-fa-old"].consistencyOutcome).toBe(
      "INSUFFICIENT_INFORMATION",
    );
    expect(s.foundationAnalyses["srm-fa-old"].blocksTrustedConclusions).toBe(
      true,
    );
    expect(s.complexityAnalyses["srm-ca-old"].resourceAssumptionIds).toEqual([]);
    expect(s.complexityAnalyses["srm-ca-old"].lifecycle).toBe("ACTIVE");
  });
});

describe("evaluateStructureConsistency unit", () => {
  it("reports ringDegree conflicts", () => {
    const r = evaluateStructureConsistency({
      parameterSet: {
        id: "p",
        version: 1,
        algorithmFamilyId: "af",
        publishedName: "x",
        paramTupleHash: "h",
        structureClass: "STRUCTURED_LATTICE",
        problemFamilyId: "pf",
        algebraicStructureId: "as",
        ringDegree: 256,
        moduleRank: 2,
        lifecycle: "ACTIVE",
        createdAt: new Date().toISOString(),
      },
      algebraicStructure: {
        id: "as",
        version: 1,
        name: "as",
        foundationId: "f",
        structureClass: "STRUCTURED_LATTICE",
        ringDegree: 512,
        moduleRank: 2,
      },
    });
    expect(r.outcome).toBe("CONTRADICTORY");
    expect(r.rationale.some((x) => /ringDegree/i.test(x))).toBe(true);
  });
});

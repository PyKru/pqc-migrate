/**
 * Seed catalog for lattice/PQC identities used by the CRI vertical slice.
 * Exact ML-KEM parameter tuples are documented publicly (FIPS 203); values here
 * are for identity matching only — not a security evaluation.
 */
import { newSrmId, parameterTupleHash } from "./ids";
import type { CriResearchStore } from "./store";
import type {
  Algorithm,
  AlgorithmFamily,
  AttackModel,
  MathematicalFoundation,
  MathematicalProblem,
  ParameterSet,
  ProblemFamily,
  SecurityAssumption,
} from "./types";

const NOW = "2026-12-01T00:00:00.000Z";

export const CATALOG_SEEDS = {
  foundationLattice: "srm-mf-lattice",
  pfModuleLwe: "srm-pf-module-lwe",
  pfRingLwe: "srm-pf-ring-lwe",
  pfLwe: "srm-pf-lwe",
  afMlKem: "srm-af-ml-kem",
  afMlDsa: "srm-af-ml-dsa",
  afUnstructuredLwe: "srm-af-unstructured-lwe",
  algMlKem: "srm-av-ml-kem",
  algMlDsa: "srm-av-ml-dsa",
  ps512: "srm-ps-mlkem-512-v1",
  ps768: "srm-ps-mlkem-768-v1",
  ps1024: "srm-ps-mlkem-1024-v1",
  psMlDsa44: "srm-ps-mldsa-44-v1",
  amClassicalAsymp: "srm-am-classical-asymp",
  amClassicalConcrete: "srm-am-classical-concrete",
  amQuantumFavorable: "srm-am-quantum-favorable",
  amQuantumConcrete: "srm-am-quantum-concrete",
  amQuantumAsymp: "srm-am-quantum-asymp",
  saModuleLwe: "srm-sa-module-lwe",
  piModuleLwe: "srm-pi-module-lwe",
} as const;

export function seedStandardCatalog(store: CriResearchStore): void {
  store.mutate((s) => {
    if (Object.keys(s.foundations).length > 0) return;

    const foundation: MathematicalFoundation = {
      id: CATALOG_SEEDS.foundationLattice,
      version: 1,
      name: "Lattice-based cryptography",
      description:
        "Hardness rooted in lattice problems (LWE / Ring-LWE / Module-LWE and relatives).",
    };
    s.foundations[foundation.id] = foundation;

    const families: ProblemFamily[] = [
      {
        id: CATALOG_SEEDS.pfLwe,
        version: 1,
        foundationId: foundation.id,
        name: "LWE",
        aliases: ["Learning With Errors", "unstructured LWE"],
      },
      {
        id: CATALOG_SEEDS.pfRingLwe,
        version: 1,
        foundationId: foundation.id,
        name: "Ring-LWE",
        aliases: ["RLWE"],
      },
      {
        id: CATALOG_SEEDS.pfModuleLwe,
        version: 1,
        foundationId: foundation.id,
        name: "Module-LWE",
        aliases: ["MLWE"],
      },
    ];
    for (const f of families) s.problemFamilies[f.id] = f;

    const problem: MathematicalProblem = {
      id: CATALOG_SEEDS.piModuleLwe,
      version: 1,
      foundationId: foundation.id,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      name: "Module Learning With Errors",
      description: "Search/decision Module-LWE over polynomial rings.",
    };
    s.problems[problem.id] = problem;

    const amClassicalAsymp: AttackModel = {
      id: CATALOG_SEEDS.amClassicalAsymp,
      version: 1,
      name: "Classical asymptotic cryptanalysis",
      classical: true,
      quantum: false,
      asymptotic: true,
      concrete: false,
      online: false,
      offline: true,
      assumptions: ["asymptotic model", "may omit concrete cost"],
    };
    const amClassicalConcrete: AttackModel = {
      id: CATALOG_SEEDS.amClassicalConcrete,
      version: 1,
      name: "Classical concrete resource model",
      classical: true,
      quantum: false,
      asymptotic: false,
      concrete: true,
      online: false,
      offline: true,
      assumptions: ["stated classical cost model"],
    };
    const amQuantumFavorable: AttackModel = {
      id: CATALOG_SEEDS.amQuantumFavorable,
      version: 1,
      name: "Quantum resource estimate (favorable assumptions)",
      classical: false,
      quantum: true,
      asymptotic: false,
      concrete: true,
      online: false,
      offline: true,
      assumptions: [
        "favorable quantum architecture assumptions",
        "not established as practical fact without independent review",
      ],
    };
    const amQuantumConcrete: AttackModel = {
      id: CATALOG_SEEDS.amQuantumConcrete,
      version: 1,
      name: "Quantum concrete resource model",
      classical: false,
      quantum: true,
      asymptotic: false,
      concrete: true,
      online: false,
      offline: true,
      assumptions: ["stated quantum cost model"],
    };
    const amQuantumAsymp: AttackModel = {
      id: CATALOG_SEEDS.amQuantumAsymp,
      version: 1,
      name: "Quantum asymptotic cryptanalysis",
      classical: false,
      quantum: true,
      asymptotic: true,
      concrete: false,
      online: false,
      offline: true,
      assumptions: [
        "asymptotic quantum model",
        "concrete cost may be galactic / unstated",
      ],
    };
    for (const am of [
      amClassicalAsymp,
      amClassicalConcrete,
      amQuantumFavorable,
      amQuantumConcrete,
      amQuantumAsymp,
    ]) {
      s.attackModels[am.id] = am;
    }

    const assumption: SecurityAssumption = {
      id: CATALOG_SEEDS.saModuleLwe,
      version: 1,
      name: "Module-LWE hardness",
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      notes: ["Parameter-set specific; family membership alone is insufficient."],
    };
    s.assumptions[assumption.id] = assumption;

    const afMlKem: AlgorithmFamily = {
      id: CATALOG_SEEDS.afMlKem,
      version: 1,
      name: "ML-KEM",
      foundationId: foundation.id,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      constructionKind: "KEM",
    };
    const afMlDsa: AlgorithmFamily = {
      id: CATALOG_SEEDS.afMlDsa,
      version: 1,
      name: "ML-DSA",
      foundationId: foundation.id,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      constructionKind: "SIG",
    };
    const afUnstructured: AlgorithmFamily = {
      id: CATALOG_SEEDS.afUnstructuredLwe,
      version: 1,
      name: "Unstructured-LWE family (generic)",
      foundationId: foundation.id,
      problemFamilyId: CATALOG_SEEDS.pfLwe,
      constructionKind: "GENERIC",
    };
    s.algorithmFamilies[afMlKem.id] = afMlKem;
    s.algorithmFamilies[afMlDsa.id] = afMlDsa;
    s.algorithmFamilies[afUnstructured.id] = afUnstructured;

    const alg: Algorithm = {
      id: CATALOG_SEEDS.algMlKem,
      version: 1,
      algorithmFamilyId: afMlKem.id,
      name: "ML-KEM (FIPS 203)",
    };
    const algDsa: Algorithm = {
      id: CATALOG_SEEDS.algMlDsa,
      version: 1,
      algorithmFamilyId: afMlDsa.id,
      name: "ML-DSA (FIPS 204)",
    };
    s.algorithms[alg.id] = alg;
    s.algorithms[algDsa.id] = algDsa;

    const mkPs = (
      id: string,
      publishedName: string,
      moduleRank: number,
      modulusQ: string,
    ): ParameterSet => {
      const tuple = {
        algorithmFamilyId: afMlKem.id,
        publishedName,
        ringDegree: 256,
        moduleRank,
        modulusQ,
        errorDistribution: { family: "centered-binomial", eta: "per-FIPS-203" },
        structureClass: "STRUCTURED_LATTICE" as const,
      };
      return {
        id,
        version: 1,
        algorithmFamilyId: afMlKem.id,
        algorithmId: alg.id,
        publishedName,
        paramTupleHash: parameterTupleHash(tuple),
        structureClass: "STRUCTURED_LATTICE",
        problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
        ringDegree: 256,
        moduleRank,
        modulusQ,
        errorDistribution: tuple.errorDistribution,
        lifecycle: "ACTIVE",
        createdAt: NOW,
      };
    };

    // Public FIPS 203 parameter names; ranks are identity metadata only.
    s.parameterSets[CATALOG_SEEDS.ps512] = mkPs(
      CATALOG_SEEDS.ps512,
      "ML-KEM-512",
      2,
      "3329",
    );
    s.parameterSets[CATALOG_SEEDS.ps768] = mkPs(
      CATALOG_SEEDS.ps768,
      "ML-KEM-768",
      3,
      "3329",
    );
    s.parameterSets[CATALOG_SEEDS.ps1024] = mkPs(
      CATALOG_SEEDS.ps1024,
      "ML-KEM-1024",
      4,
      "3329",
    );

    // ML-DSA-44 named in CIRG footnote — identity metadata only (not a cryptanalytic oracle)
    const mldsaTuple = {
      algorithmFamilyId: afMlDsa.id,
      publishedName: "ML-DSA-44",
      ringDegree: 256,
      moduleRank: null as number | null,
      modulusQ: "FIPS-204-ML-DSA-44",
      errorDistribution: { family: "per-FIPS-204", note: "identity-only" },
      structureClass: "STRUCTURED_LATTICE" as const,
    };
    s.parameterSets[CATALOG_SEEDS.psMlDsa44] = {
      id: CATALOG_SEEDS.psMlDsa44,
      version: 1,
      algorithmFamilyId: afMlDsa.id,
      algorithmId: algDsa.id,
      publishedName: "ML-DSA-44",
      paramTupleHash: parameterTupleHash(mldsaTuple),
      structureClass: "STRUCTURED_LATTICE",
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      ringDegree: 256,
      modulusQ: "FIPS-204-ML-DSA-44",
      errorDistribution: mldsaTuple.errorDistribution,
      lifecycle: "ACTIVE",
      createdAt: NOW,
    };

    store.appendHistory(s, {
      at: NOW,
      kind: "CATALOG_SEEDED",
      summary: "Seeded lattice/ML-KEM/ML-DSA catalog for CRI-ENGINEERING-02",
    });
  });
}

/** Create a new ParameterSet version when numeric params change (new id). */
export function registerParameterSet(
  store: CriResearchStore,
  input: {
    algorithmFamilyId: string;
    algorithmId?: string;
    publishedName: string;
    problemFamilyId: string;
    structureClass: ParameterSet["structureClass"];
    ringDegree?: number;
    moduleRank?: number;
    modulusQ?: string;
    errorDistribution?: Record<string, unknown>;
    seed?: string;
  },
): ParameterSet {
  let created!: ParameterSet;
  store.mutate((s) => {
    const id = newSrmId("parameterSet", {
      seed: input.seed ?? `${input.publishedName}:${input.modulusQ}:${input.moduleRank}`,
    });
    const hash = parameterTupleHash({
      algorithmFamilyId: input.algorithmFamilyId,
      publishedName: input.publishedName,
      ringDegree: input.ringDegree,
      moduleRank: input.moduleRank,
      modulusQ: input.modulusQ,
      errorDistribution: input.errorDistribution,
      structureClass: input.structureClass,
    });
    created = {
      id,
      version: 1,
      algorithmFamilyId: input.algorithmFamilyId,
      algorithmId: input.algorithmId,
      publishedName: input.publishedName,
      paramTupleHash: hash,
      structureClass: input.structureClass,
      problemFamilyId: input.problemFamilyId,
      ringDegree: input.ringDegree,
      moduleRank: input.moduleRank,
      modulusQ: input.modulusQ,
      errorDistribution: input.errorDistribution,
      lifecycle: "ACTIVE",
      createdAt: new Date().toISOString(),
    };
    s.parameterSets[id] = created;
    store.appendHistory(s, {
      at: created.createdAt,
      kind: "PARAMETER_SET_REGISTERED",
      summary: `Registered ${created.publishedName}`,
      refs: { parameterSetId: id },
    });
  });
  return created;
}

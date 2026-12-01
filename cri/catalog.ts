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
  AlgebraicStructure,
  AttackModel,
  FoundationClassCode,
  MathematicalFoundation,
  MathematicalProblem,
  ParameterSet,
  ProblemFamily,
  SecurityAssumption,
} from "./types";

const NOW = "2026-12-01T00:00:00.000Z";

export const CATALOG_SEEDS = {
  foundationLattice: "srm-mf-lattice",
  foundationIf: "srm-mf-if",
  foundationFfDl: "srm-mf-ff-dl",
  foundationEcDl: "srm-mf-ec-dl",
  foundationCode: "srm-mf-code",
  foundationMq: "srm-mf-mq",
  foundationHash: "srm-mf-hash",
  foundationIsogeny: "srm-mf-isogeny",
  foundationSym: "srm-mf-sym",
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
  asMlKem512: "srm-as-mlkem-512",
  asMlKem768: "srm-as-mlkem-768",
  asMlKem1024: "srm-as-mlkem-1024",
  asUnstructuredLwe: "srm-as-unstructured-lwe",
  amClassicalAsymp: "srm-am-classical-asymp",
  amClassicalConcrete: "srm-am-classical-concrete",
  amQuantumFavorable: "srm-am-quantum-favorable",
  amQuantumConcrete: "srm-am-quantum-concrete",
  amQuantumAsymp: "srm-am-quantum-asymp",
  saModuleLwe: "srm-sa-module-lwe",
  piModuleLwe: "srm-pi-module-lwe",
} as const;

const TAXONOMY_FOUNDATIONS: Array<{
  id: string;
  name: string;
  classCode: FoundationClassCode;
  description: string;
}> = [
  {
    id: CATALOG_SEEDS.foundationIf,
    name: "Integer factorization",
    classCode: "IF",
    description: "RSA-class moduli and related number-field sieves.",
  },
  {
    id: CATALOG_SEEDS.foundationFfDl,
    name: "Finite-field discrete logarithms",
    classCode: "FF_DL",
    description: "Multiplicative-group DL; pairing-friendly fields as separate assumptions.",
  },
  {
    id: CATALOG_SEEDS.foundationEcDl,
    name: "Elliptic-curve discrete logarithms",
    classCode: "EC_DL",
    description: "ECDLP over prime/binary curves; twist/security caveats as parameters.",
  },
  {
    id: CATALOG_SEEDS.foundationCode,
    name: "Code-based cryptography",
    classCode: "CODE",
    description: "Syndrome decoding and related code families.",
  },
  {
    id: CATALOG_SEEDS.foundationMq,
    name: "Multivariate polynomial problems",
    classCode: "MQ",
    description: "MQ / HFE-class and related constructions.",
  },
  {
    id: CATALOG_SEEDS.foundationHash,
    name: "Hash-based constructions",
    classCode: "HASH",
    description: "Stateless/stateful signatures; hash assumption binding.",
  },
  {
    id: CATALOG_SEEDS.foundationIsogeny,
    name: "Isogeny-based problems",
    classCode: "ISOGENY",
    description: "Isogeny graphs and related (maturity labeled).",
  },
  {
    id: CATALOG_SEEDS.foundationSym,
    name: "Symmetric cryptography",
    classCode: "SYM",
    description: "Block/stream/hash PRFs — not a PQC public-key foundation.",
  },
];

/** Idempotent enrichment: taxonomy foundations + algebraic structures (ENG-06). */
export function ensureFoundationTaxonomy(store: CriResearchStore): void {
  store.mutate((s) => {
    if (!s.algebraicStructures) s.algebraicStructures = {};

    const lattice: MathematicalFoundation = {
      id: CATALOG_SEEDS.foundationLattice,
      version: 1,
      name: "Lattice-based cryptography",
      classCode: "LATTICE",
      description:
        "Hardness rooted in lattice problems (LWE / Ring-LWE / Module-LWE and relatives).",
    };
    const existingLattice = s.foundations[lattice.id];
    if (!existingLattice) {
      s.foundations[lattice.id] = lattice;
    } else if (!existingLattice.classCode) {
      existingLattice.classCode = "LATTICE";
    }

    for (const f of TAXONOMY_FOUNDATIONS) {
      if (!s.foundations[f.id]) {
        s.foundations[f.id] = {
          id: f.id,
          version: 1,
          name: f.name,
          classCode: f.classCode,
          description: f.description,
        };
      }
    }

    const mkAs = (
      id: string,
      name: string,
      moduleRank: number | undefined,
      structureClass: AlgebraicStructure["structureClass"],
      notes: string[],
    ): AlgebraicStructure => ({
      id,
      version: 1,
      name,
      foundationId: CATALOG_SEEDS.foundationLattice,
      structureClass,
      ringDegree: structureClass === "STRUCTURED_LATTICE" ? 256 : undefined,
      moduleRank,
      modulusQ: structureClass === "STRUCTURED_LATTICE" ? "3329" : undefined,
      notes,
    });

    const structures: AlgebraicStructure[] = [
      mkAs(
        CATALOG_SEEDS.asMlKem512,
        "ML-KEM-512 Module-LWE structure",
        2,
        "STRUCTURED_LATTICE",
        ["Fixed ring degree n=256; module rank k=2 — distinct from rank scaling alone"],
      ),
      mkAs(
        CATALOG_SEEDS.asMlKem768,
        "ML-KEM-768 Module-LWE structure",
        3,
        "STRUCTURED_LATTICE",
        ["Fixed ring degree n=256; module rank k=3"],
      ),
      mkAs(
        CATALOG_SEEDS.asMlKem1024,
        "ML-KEM-1024 Module-LWE structure",
        4,
        "STRUCTURED_LATTICE",
        ["Fixed ring degree n=256; module rank k=4"],
      ),
      mkAs(
        CATALOG_SEEDS.asUnstructuredLwe,
        "Unstructured LWE (generic)",
        undefined,
        "UNSTRUCTURED_LATTICE",
        ["No ring/module algebraic structure beyond generic lattices"],
      ),
    ];
    for (const as of structures) {
      if (!s.algebraicStructures[as.id]) s.algebraicStructures[as.id] = as;
    }

    // Bind parameter sets to algebraic structures when present
    const binds: Array<[string, string]> = [
      [CATALOG_SEEDS.ps512, CATALOG_SEEDS.asMlKem512],
      [CATALOG_SEEDS.ps768, CATALOG_SEEDS.asMlKem768],
      [CATALOG_SEEDS.ps1024, CATALOG_SEEDS.asMlKem1024],
    ];
    for (const [psId, asId] of binds) {
      const ps = s.parameterSets[psId];
      if (ps && !ps.algebraicStructureId) ps.algebraicStructureId = asId;
    }
  });
}

export function seedStandardCatalog(store: CriResearchStore): void {
  store.mutate((s) => {
    if (Object.keys(s.foundations).length > 0) return;

    const foundation: MathematicalFoundation = {
      id: CATALOG_SEEDS.foundationLattice,
      version: 1,
      name: "Lattice-based cryptography",
      classCode: "LATTICE",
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
    const ps512 = mkPs(CATALOG_SEEDS.ps512, "ML-KEM-512", 2, "3329");
    ps512.algebraicStructureId = CATALOG_SEEDS.asMlKem512;
    s.parameterSets[CATALOG_SEEDS.ps512] = ps512;
    const ps768 = mkPs(CATALOG_SEEDS.ps768, "ML-KEM-768", 3, "3329");
    ps768.algebraicStructureId = CATALOG_SEEDS.asMlKem768;
    s.parameterSets[CATALOG_SEEDS.ps768] = ps768;
    const ps1024 = mkPs(CATALOG_SEEDS.ps1024, "ML-KEM-1024", 4, "3329");
    ps1024.algebraicStructureId = CATALOG_SEEDS.asMlKem1024;
    s.parameterSets[CATALOG_SEEDS.ps1024] = ps1024;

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
      summary: "Seeded lattice/ML-KEM/ML-DSA catalog for CRI shared research model",
    });
  });
  // Always ensure ENG-06 taxonomy + algebraic structures (idempotent)
  ensureFoundationTaxonomy(store);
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

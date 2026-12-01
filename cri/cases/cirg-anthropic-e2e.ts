/**
 * CRI-ENGINEERING-02 — CIRG Nov 30, 2026 assessment of Anthropic lattice findings.
 * Source: https://cirg.org/statements/1/
 *
 * Fixture records what CIRG reports. It is NOT independent verification of
 * Anthropic’s underlying mathematics, NOT a production vulnerability declaration,
 * and NOT certification.
 */
import path from "node:path";
import { CATALOG_SEEDS } from "../catalog";
import { assessAttack } from "../attack-assessment";
import {
  assertNoSilentFamilyApplicable,
  evaluateApplicability,
} from "../applicability";
import { analyzeAttackComplexity } from "../complexity-analysis";
import { analyzeMathematicalFoundation } from "../foundation-analysis";
import { extractClaims, ingestResearchSource, verifySourceIntegrity } from "../ingest";
import { createCriStore } from "../pipeline";
import type {
  ApplicabilityConclusion,
  AttackAssessment,
  AttackComplexityAnalysis,
  FoundationAnalysis,
  ResearchClaim,
  ResearchSource,
} from "../types";

export const CIRG_FIXTURE =
  "tests/fixtures/cri/cirg-statement-1-2026-11-30.json";

export const CIRG_SOURCE_URI = "https://cirg.org/statements/1/";

export interface CirgPipelineStage {
  stage: string;
  status: "ok" | "skipped" | "blocked";
  summary: string;
  details?: Record<string, unknown>;
}

export interface CirgEndToEndResult {
  engineeringSlice: "CRI-ENGINEERING-08";
  parentAuthorization: "CRI-ENGINEERING-01";
  sourceUri: string;
  fixturePath: string;
  stages: CirgPipelineStage[];
  source: ResearchSource;
  integrity: { ok: boolean; expected: string; actual?: string };
  claims: ResearchClaim[];
  attackAssessments: AttackAssessment[];
  foundationAnalyses: FoundationAnalysis[];
  complexityAnalyses: AttackComplexityAnalysis[];
  applicability: ApplicabilityConclusion[];
  limitations: string[];
  storeRoot: string;
}

export function runCirgAnthropicEndToEnd(opts?: {
  storeRoot?: string;
  repoRoot?: string;
}): CirgEndToEndResult {
  const repoRoot = opts?.repoRoot ?? path.resolve(__dirname, "../..");
  const storeRoot =
    opts?.storeRoot ?? path.join(repoRoot, ".cri-store", "cirg-e2e");
  const store = createCriStore(storeRoot, { seedCatalog: true });
  const stages: CirgPipelineStage[] = [];
  const limitations = [
    "CIRG statement is evidence of what CIRG reports — not independent verification of Anthropic mathematics",
    "No automatic organizational vulnerability declaration",
    "Missing full per-parameter attack-cost tables remain UNKNOWN (not inferred)",
    "Structured Module/Ring-LWE scope must not silently become universal lattice vulnerability",
    "Theoretical/asymptotic quantum improvement ≠ practical exploitability",
    "Quantum resource estimates retain favorable assumptions and HIGH uncertainty",
    "CRI-00 disposition unchanged; Phase 3 unauthorized",
  ];

  // 1. Research Source ingest
  const ingested = ingestResearchSource(store, repoRoot, {
    artifactPath: CIRG_FIXTURE,
    title:
      "Initial Assessment of Anthropic’s Findings on Lattice Cryptography",
    publisher: "Cryptography Incident Review Group (CIRG)",
    publishedAt: "2026-11-30",
    sourceUri: CIRG_SOURCE_URI,
    evidenceClass: "EV_INDEP_ANALYSIS",
    contentType: "application/json",
    seed: "cri-eng-02-cirg-statement-1",
  });
  stages.push({
    stage: "ResearchSource",
    status: "ok",
    summary: `Ingested CIRG statement fixture digest=${ingested.source.contentDigest.slice(0, 16)}… trust=${ingested.source.trustClass}`,
    details: {
      sourceId: ingested.source.id,
      publishedAt: ingested.source.publishedAt,
      sourceUri: ingested.source.sourceUri,
      created: ingested.created,
      warnings: ingested.warnings,
    },
  });

  // 2. Provenance verification
  const integrity = verifySourceIntegrity(store, ingested.source.id);
  stages.push({
    stage: "ProvenanceVerification",
    status: integrity.ok ? "ok" : "blocked",
    summary: integrity.ok
      ? "Artifact digest matches stored provenance"
      : "Integrity failure — trusted conclusions blocked",
    details: {
      expected: integrity.expected,
      actual: integrity.actual,
      trustClass: store.get().sources[ingested.source.id].trustClass,
    },
  });

  // 3. Claim extraction (three CIRG-scoped claims)
  const extracted = extractClaims(store, ingested.source.id, [
    {
      title:
        "CIRG report: quantum quasi-polynomial algorithm for certain module-lattice / Ring- and Module-LWE problems",
      summary:
        "Per CIRG: Anthropic’s most prominent claim is a quantum quasi-polynomial-time algorithm for certain module-lattice problems, including some versions of Ring- and Module-LWE. Asymptotic significance; galactic concrete cost for NIST standards; not a practical compromise. SOURCE_ASSERTION of CIRG reporting only.",
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      // CIRG names ML-KEM-512 in a cost footnote; do NOT invent mappings for unnamed sets as EXACT breaks.
      // Exact named set for matching identity: ML-KEM-512 only. Others remain partial/family.
      parameterSetIds: [CATALOG_SEEDS.ps512],
      attackModelId: CATALOG_SEEDS.amQuantumAsymp,
      seed: "cri-eng-02-cirg-claim-q-qp-module",
      dimensions: [
        {
          code: "DIM_MATHEMATICAL_RESULT",
          epistemicState: "ASSERTED_UNVERIFIED",
          assertionKind: "SOURCE_ASSERTION",
          value:
            "quantum quasi-polynomial module-lattice attack (CIRG reporting of Anthropic)",
          limitations: [
            "Not independently verified in this repository",
            "Structured Module/Ring-LWE scope — not all lattices",
          ],
        },
        {
          code: "DIM_ASYMPTOTIC",
          epistemicState: "ASSERTED_UNVERIFIED",
          value: "n^{poly(k) log n}; n^{O(log n)} for fixed rank k",
          limitations: [
            "Asymptotic in ring degree n; NIST scales primarily via rank k with n=256 fixed (per CIRG)",
          ],
        },
        {
          code: "DIM_QUANTUM_RESOURCES",
          epistemicState: "ASSERTED_UNVERIFIED",
          value:
            "galactic; even ~2^1000 quantum ops far below cost for ML-KEM-512 under favorable assumptions (CIRG footnote)",
          assumptions: [
            "assumptions favorable to the attacker (CIRG)",
            "AI-assisted cost sense (CIRG)",
          ],
          limitations: [
            "HIGH uncertainty",
            "Favorable assumptions retained — not established fact",
          ],
        },
        {
          code: "DIM_CLASSICAL_RESOURCES",
          epistemicState: "NOT_APPLICABLE",
          value: null,
          limitations: ["CIRG: no classical improvement on mainstream lattices"],
        },
        {
          code: "DIM_EXPERIMENTAL",
          epistemicState: "NOT_APPLICABLE",
          value: "not-demonstrated",
          limitations: [
            "CIRG does not claim experimental break of deployed NIST parameters",
          ],
        },
        {
          code: "DIM_PRACTICAL",
          epistemicState: "NOT_APPLICABLE",
          value: "false",
          limitations: [
            "CIRG: attack falls far short of compromising current NIST standards",
          ],
        },
      ],
    },
    {
      title: "CIRG report: no classical attack improvement on mainstream lattices",
      summary:
        "CIRG reports no classical improvement on mainstream structured or unstructured lattice cryptosystems.",
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      parameterSetIds: [],
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      seed: "cri-eng-02-cirg-claim-no-classical",
      dimensions: [
        {
          code: "DIM_MATHEMATICAL_RESULT",
          epistemicState: "ASSERTED_UNVERIFIED",
          value: "no classical improvement reported",
        },
      ],
    },
    {
      title:
        "CIRG report: no quantum improvement on unstructured lattices; foundations strengthened",
      summary:
        "Must not transfer Module-LWE structured results to unstructured LWE as a universal lattice vulnerability.",
      algorithmFamilyId: CATALOG_SEEDS.afUnstructuredLwe,
      problemFamilyId: CATALOG_SEEDS.pfLwe,
      parameterSetIds: [],
      attackModelId: CATALOG_SEEDS.amQuantumAsymp,
      seed: "cri-eng-02-cirg-claim-unstructured",
      dimensions: [
        {
          code: "DIM_MATHEMATICAL_RESULT",
          epistemicState: "ASSERTED_UNVERIFIED",
          value:
            "unstructured foundations strengthened; no quantum attack improvement (CIRG)",
          limitations: ["Structure-class scope only"],
        },
      ],
    },
  ]);
  stages.push({
    stage: "ClaimExtraction",
    status: "ok",
    summary: `Extracted ${extracted.claims.length} claim(s); links=${extracted.evidenceLinksCreated}`,
    details: {
      claimIds: extracted.claims.map((c) => c.id),
      assertionKinds: extracted.claims.flatMap((c) =>
        c.dimensions.map((d) => `${d.code}:${d.assertionKind}`),
      ),
    },
  });

  // Reprocess identical claims → deterministic, no duplicates
  const again = extractClaims(store, ingested.source.id, [
    {
      title: extracted.claims[0].title,
      summary: extracted.claims[0].summary,
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      parameterSetIds: [CATALOG_SEEDS.ps512],
      attackModelId: CATALOG_SEEDS.amQuantumAsymp,
      seed: "cri-eng-02-cirg-claim-q-qp-module",
    },
  ]);
  stages.push({
    stage: "ParameterIdentification",
    status: "ok",
    summary:
      "Primary claim bound to ML-KEM-512 ParameterSet identity only; other NIST sets not inferred as EXACT",
    details: {
      exactParameterSetIds: [CATALOG_SEEDS.ps512],
      namedButNotExactMapped: ["ML-DSA-44 (catalog present; claim scope not auto-EXACT)"],
      missingParameterTables: "CIRG does not publish full per-set cost tables — UNKNOWN",
      deterministicReprocess: {
        claimId: again.claims[0]?.id,
        sameAsFirst: again.claims[0]?.id === extracted.claims[0].id,
        totalClaimsInStore: Object.keys(store.get().claims).length,
      },
    },
  });

  // 4–5. Attack classification (orthogonal dimensions)
  const primary = extracted.claims[0];
  const attack = assessAttack(store, {
    claimId: primary.id,
    attackModelId: CATALOG_SEEDS.amQuantumAsymp,
    mathematicalResult: {
      value:
        "quantum quasi-polynomial module-lattice attack (CIRG reporting)",
      epistemicState: "ASSERTED_UNVERIFIED",
    },
    asymptotic: {
      asymptoticClass: "n^{poly(k) log n} (fixed-k: n^{O(log n)})",
      epistemicState: "ASSERTED_UNVERIFIED",
      notes: ["Asymptotic ≠ practical"],
    },
    quantumResources: {
      qubits: "unspecified-large / galactic scale (CIRG)",
      uncertaintyClass: "HIGH",
      favorableAssumptions: [
        "assumptions favorable to the attacker (CIRG footnote)",
        "AI-assisted optimization/estimate (CIRG)",
      ],
      epistemicState: "ASSERTED_UNVERIFIED",
      notes: [
        "Even ~2^1000 quantum operations far below cost for ML-KEM-512 (CIRG)",
      ],
    },
    resourceAssumptions: {
      executionModel: "QUANTUM",
      hardwareArchitecture: "unspecified (CIRG)",
      hardwareAssumptions: [
        "assumptions favorable to the attacker (CIRG footnote)",
        "AI-assisted optimization/estimate (CIRG)",
      ],
      circuitModel: "UNSPECIFIED",
      qubitKind: "UNSPECIFIED",
      parallelizationModel: "UNKNOWN",
      uncertaintyClass: "HIGH",
      provenanceNotes: [
        "CIRG galactic cost footnote — circuit/parallelization not specified",
      ],
    },
    experimental: {
      demonstrated: false,
      parameterSetIds: [CATALOG_SEEDS.ps512],
      summary: "No experimental demonstration of breaking deployed NIST parameters in CIRG statement",
      epistemicState: "NOT_APPLICABLE",
    },
    practical: {
      practicalExploitability: false,
      epistemicState: "NOT_APPLICABLE",
      rationale:
        "CIRG: attack falls far short of compromising current NIST standards; continue PQC transition",
    },
  });
  stages.push({
    stage: "AttackClassification",
    status: "ok",
    summary:
      "Orthogonal dimensions recorded; practicality NOT promoted from asymptotic/quantum estimate",
    details: {
      attackAssessmentId: attack.assessment.id,
      dimensions: {
        mathematicalResult: attack.assessment.mathematicalResult,
        asymptoticComplexity: attack.assessment.asymptoticComplexity,
        classicalResources: attack.assessment.classicalResources ?? null,
        quantumResources: attack.assessment.quantumResources,
        experimentalDemonstration: attack.assessment.experimentalDemonstration,
        practicalExploitability: attack.assessment.practicalExploitability,
      },
      refusedPromotions: attack.refusedPromotions,
    },
  });

  // Also assess the unstructured claim (no silent Module-LWE transfer)
  const unstructured = extracted.claims[2];
  const unstructuredAttack = assessAttack(store, {
    claimId: unstructured.id,
    attackModelId: CATALOG_SEEDS.amQuantumAsymp,
    mathematicalResult: {
      value: "no quantum improvement; foundations strengthened (CIRG)",
      epistemicState: "ASSERTED_UNVERIFIED",
    },
    practical: {
      practicalExploitability: false,
      epistemicState: "NOT_APPLICABLE",
      rationale: "Unstructured scope — not a Module-LWE break transfer",
    },
  });

  // 5b. Mathematical foundation analysis (CRI-01 / ENG-06)
  const faPrimary = analyzeMathematicalFoundation(store, {
    subjectKind: "parameterSet",
    subjectId: CATALOG_SEEDS.ps512,
    claimedProblemFamilyHint: "Ring-LWE / Module-LWE",
  });
  const faClaim = analyzeMathematicalFoundation(store, {
    subjectKind: "claim",
    subjectId: primary.id,
    claimedProblemFamilyHint: "Ring-LWE",
  });
  const faUnstructured = analyzeMathematicalFoundation(store, {
    subjectKind: "algorithmFamily",
    subjectId: CATALOG_SEEDS.afUnstructuredLwe,
  });
  stages.push({
    stage: "MathematicalFoundationAnalysis",
    status: "ok",
    summary:
      "Foundation chain mapped with structured/unstructured and Module/Ring/LWE discriminations",
    details: {
      analyses: [faPrimary, faClaim, faUnstructured].map((a) => ({
        id: a.id,
        subjectKind: a.subjectKind,
        subjectId: a.subjectId,
        foundationClassCode: a.foundationClassCode,
        problemFamilyId: a.problemFamilyId,
        structureClass: a.structureClass,
        discriminations: a.discriminations,
        gaps: a.gaps,
        mappingChain: a.mappingChain,
      })),
    },
  });

  // 5c. Attack complexity analysis (CRI-02 / ENG-06)
  const caPrimary = analyzeAttackComplexity(store, {
    claimId: primary.id,
  });
  stages.push({
    stage: "AttackComplexityAssessment",
    status: "ok",
    summary:
      "Asymptotic vs concrete and classical vs quantum kept incomparable; favorable assumptions retained",
    details: {
      id: caPrimary.id,
      overallEpistemicState: caPrimary.overallEpistemicState,
      comparability: caPrimary.comparability,
      favorableAssumptions: caPrimary.favorableAssumptions,
      refusedComparisons: caPrimary.refusedComparisons,
      conflicts: caPrimary.conflicts,
      summary: caPrimary.summary,
    },
  });

  // 6–7. Asset matching → Applicability conclusion
  const assets = [
    {
      assetId: "asset-mlkem-512",
      assetLabel: "Sample TLS KEM (ML-KEM-512)",
      parameterSetId: CATALOG_SEEDS.ps512,
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      publishedParameterName: "ML-KEM-512",
    },
    {
      assetId: "asset-mlkem-768",
      assetLabel: "Sample API KEM (ML-KEM-768)",
      parameterSetId: CATALOG_SEEDS.ps768,
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
    },
    {
      assetId: "asset-mldsa-44",
      assetLabel: "Sample signature (ML-DSA-44)",
      parameterSetId: CATALOG_SEEDS.psMlDsa44,
      algorithmFamilyId: CATALOG_SEEDS.afMlDsa,
    },
    {
      assetId: "asset-unstructured-lwe",
      assetLabel: "Sample unstructured-LWE construction",
      algorithmFamilyId: CATALOG_SEEDS.afUnstructuredLwe,
    },
    {
      assetId: "asset-family-only-lattice",
      assetLabel: "Generic ML-KEM family row (no params)",
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
    },
    {
      assetId: "asset-missing-params",
      assetLabel: "Inventory row with unknown parameters",
    },
  ];

  const primaryApp = evaluateApplicability(store, {
    claimId: primary.id,
    targets: assets,
    attackModelId: CATALOG_SEEDS.amQuantumAsymp,
  });
  assertNoSilentFamilyApplicable(primaryApp.determinations);

  const unstructuredApp = evaluateApplicability(store, {
    claimId: unstructured.id,
    targets: [
      {
        assetId: "asset-unstructured-lwe",
        algorithmFamilyId: CATALOG_SEEDS.afUnstructuredLwe,
      },
      {
        assetId: "asset-mlkem-512",
        parameterSetId: CATALOG_SEEDS.ps512,
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      },
    ],
  });

  stages.push({
    stage: "AssetMatching",
    status: "ok",
    summary: `Matched primary claim against ${assets.length} sample assets`,
    details: {
      matches: primaryApp.determinations.map((d) => ({
        assetId: d.assetId,
        matchQuality: d.matchQuality,
        parameterSetId: d.parameterSetId,
      })),
    },
  });

  const allApp = [
    ...primaryApp.determinations,
    ...unstructuredApp.determinations,
  ];
  stages.push({
    stage: "ApplicabilityConclusion",
    status: "ok",
    summary: "Applicability verdicts issued with explicit rationale (no silent family APPLICABLE)",
    details: {
      conclusions: allApp.map((d) => ({
        assetId: d.assetId,
        claimId: d.claimId,
        verdict: d.verdict,
        matchQuality: d.matchQuality,
        rationale: d.rationale,
        lifecycle: d.lifecycle,
      })),
    },
  });

  return {
    engineeringSlice: "CRI-ENGINEERING-08",
    parentAuthorization: "CRI-ENGINEERING-01",
    sourceUri: CIRG_SOURCE_URI,
    fixturePath: CIRG_FIXTURE,
    stages,
    source: store.get().sources[ingested.source.id],
    integrity: {
      ok: integrity.ok,
      expected: integrity.expected,
      actual: integrity.actual,
    },
    claims: Object.values(store.get().claims).filter(
      (c) => c.sourceId === ingested.source.id,
    ),
    attackAssessments: [
      attack.assessment,
      unstructuredAttack.assessment,
    ],
    foundationAnalyses: [faPrimary, faClaim, faUnstructured],
    complexityAnalyses: [caPrimary],
    applicability: allApp,
    limitations,
    storeRoot: path.resolve(storeRoot),
  };
}

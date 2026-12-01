/**
 * Real-world-style end-to-end case for CRI-ENGINEERING-01.
 * Processes the Module-LWE subset research fixture against a mixed estate:
 * ML-KEM-512 (exact), ML-KEM-768 (family/partial), unstructured LWE asset (none),
 * and a family-only lattice asset.
 */
import path from "node:path";
import { CATALOG_SEEDS } from "../catalog";
import { runResearchIntelligencePipeline } from "../pipeline";
import type { PipelineRunResult } from "../pipeline";

export const MODULE_LWE_FIXTURE =
  "tests/fixtures/cri/module-lwe-subset-claim.json";

export function runModuleLweEndToEnd(opts?: {
  storeRoot?: string;
  repoRoot?: string;
}): PipelineRunResult {
  const repoRoot = opts?.repoRoot ?? path.resolve(__dirname, "../..");
  const storeRoot =
    opts?.storeRoot ??
    path.join(repoRoot, ".cri-store", "module-lwe-e2e");

  return runResearchIntelligencePipeline({
    storeRoot,
    repoRoot,
    seedCatalog: true,
    source: {
      artifactPath: MODULE_LWE_FIXTURE,
      title:
        "Structured research note: asymptotic distinguisher under restricted Module-LWE parameters",
      publisher: "CRI-ENGINEERING-01 lab fixture (public-style summary)",
      publishedAt: "2024-06-15",
      sourceUri: `fixture:${MODULE_LWE_FIXTURE}`,
      evidenceClass: "EV_PRIMARY_PAPER",
      contentType: "application/json",
      seed: "cri-eng-01-module-lwe-source",
    },
    claims: [
      {
        title:
          "Asymptotic Module-LWE distinguishing advantage for ML-KEM-512-class parameters",
        summary:
          "Asymptotic distinguishing advantage under restricted classical model for ML-KEM-512-shaped Module-LWE only. Not practical. Not family-wide.",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
        parameterSetIds: [CATALOG_SEEDS.ps512],
        attackModelId: CATALOG_SEEDS.amClassicalAsymp,
        seed: "cri-eng-01-module-lwe-claim",
        dimensions: [
          {
            code: "DIM_MATHEMATICAL_RESULT",
            epistemicState: "ASSERTED_UNVERIFIED",
            assertionKind: "SOURCE_ASSERTION",
            value:
              "asymptotic distinguishing advantage under restricted Module-LWE model",
            limitations: [
              "SOURCE_ASSERTION only",
              "Not independently verified in this pipeline",
            ],
          },
          {
            code: "DIM_ASYMPTOTIC",
            epistemicState: "ASSERTED_UNVERIFIED",
            value: "asymptotic (no concrete practical cost)",
            limitations: ["Must not be read as practical exploitability"],
          },
        ],
      },
    ],
    assets: [
      {
        assetId: "asset-mlkem-512-prod",
        assetLabel: "Edge TLS terminator (ML-KEM-512)",
        parameterSetId: CATALOG_SEEDS.ps512,
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        publishedParameterName: "ML-KEM-512",
      },
      {
        assetId: "asset-mlkem-768-prod",
        assetLabel: "API gateway (ML-KEM-768)",
        parameterSetId: CATALOG_SEEDS.ps768,
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        publishedParameterName: "ML-KEM-768",
      },
      {
        assetId: "asset-mlkem-1024-prod",
        assetLabel: "Long-term archive KEM (ML-KEM-1024)",
        parameterSetId: CATALOG_SEEDS.ps1024,
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      },
      {
        assetId: "asset-family-only-lattice",
        assetLabel: "Generic lattice family inventory row (no params)",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      },
      {
        assetId: "asset-missing-params",
        assetLabel: "Legacy row with unknown parameters",
      },
    ],
  });
}

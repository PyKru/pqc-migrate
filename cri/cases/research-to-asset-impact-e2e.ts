/**
 * CRI-ENGINEERING-10 — end-to-end research→multi-asset impact demonstration.
 * Uses Module-LWE subset research against a representative inventory fixture.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { CATALOG_SEEDS } from "../catalog";
import {
  analyzeResearchToAssetImpact,
  type ResearchToAssetImpactResult,
} from "../impact-analysis";
import { elevateSourceTrust } from "../lifecycle";
import { runResearchIntelligencePipeline } from "../pipeline";
import { CriResearchStore } from "../store";
import type { AssetMatchInput, ImpactOutcome } from "../types";

export const IMPACT_INVENTORY_FIXTURE =
  "tests/fixtures/cri/multi-asset-inventory.json";

export const MODULE_LWE_CLAIM_FIXTURE =
  "tests/fixtures/cri/module-lwe-subset-claim.json";

export function loadImpactInventoryFixture(
  repoRoot: string,
): AssetMatchInput[] {
  const abs = path.join(repoRoot, IMPACT_INVENTORY_FIXTURE);
  const raw = JSON.parse(readFileSync(abs, "utf8")) as {
    assets: AssetMatchInput[];
  };
  return raw.assets;
}

export interface ResearchToAssetImpactDemoResult {
  engineeringSlice: "CRI-ENGINEERING-10";
  parentAuthorization: "CRI-01/CRI-02";
  status: "CRI_RESEARCH_TO_ASSET_IMPACT_IMPLEMENTED_PENDING_REVIEW";
  storeRoot: string;
  inventoryFixture: string;
  inventorySize: number;
  claimIds: string[];
  sourceId: string;
  impact: ResearchToAssetImpactResult;
  outcomesByAsset: Record<
    string,
    { outcome: ImpactOutcome; matchQuality: string; claimId: string }
  >;
  performance: {
    inventorySize: number;
    durationMs: number;
    recordsPerMs: number;
  };
  limitations: string[];
}

export function runResearchToAssetImpactDemo(opts?: {
  storeRoot?: string;
  repoRoot?: string;
  /** When true, elevate source trust so POTENTIAL (not QUARANTINED) paths appear. */
  elevateTrust?: boolean;
  seed?: string;
}): ResearchToAssetImpactDemoResult {
  const repoRoot = opts?.repoRoot ?? path.resolve(__dirname, "../..");
  const storeRoot =
    opts?.storeRoot ??
    path.join(repoRoot, ".cri-store", "research-to-asset-impact");
  const inventory = loadImpactInventoryFixture(repoRoot);

  const pipeline = runResearchIntelligencePipeline({
    storeRoot,
    repoRoot,
    seedCatalog: true,
    source: {
      artifactPath: MODULE_LWE_CLAIM_FIXTURE,
      title:
        "Structured research note: asymptotic distinguisher under restricted Module-LWE parameters",
      publisher: "CRI-ENGINEERING-10 lab fixture",
      publishedAt: "2024-06-15",
      sourceUri: `fixture:${MODULE_LWE_CLAIM_FIXTURE}`,
      evidenceClass: "EV_PRIMARY_PAPER",
      contentType: "application/json",
      seed: "cri-eng-10-module-lwe-source",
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
        seed: "cri-eng-10-module-lwe-claim",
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
    assets: inventory,
  });

  const store = new CriResearchStore(storeRoot);

  if (opts?.elevateTrust !== false) {
    elevateSourceTrust(store, {
      sourceId: pipeline.source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale:
        "ENG-10 demo elevation for explainable POTENTIAL paths — not a production attestation",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
  }

  const impact = analyzeResearchToAssetImpact(store, {
    claimIds: pipeline.claims.map((c) => c.id),
    inventory,
    seed: opts?.seed ?? "cri-eng-10-impact-run",
  });

  const outcomesByAsset: ResearchToAssetImpactDemoResult["outcomesByAsset"] =
    {};
  for (const rec of impact.records) {
    outcomesByAsset[rec.assetId] = {
      outcome: rec.outcome,
      matchQuality: rec.explanation.matchQuality,
      claimId: rec.claimId,
    };
  }

  return {
    engineeringSlice: "CRI-ENGINEERING-10",
    parentAuthorization: "CRI-01/CRI-02",
    status: "CRI_RESEARCH_TO_ASSET_IMPACT_IMPLEMENTED_PENDING_REVIEW",
    storeRoot,
    inventoryFixture: IMPACT_INVENTORY_FIXTURE,
    inventorySize: inventory.length,
    claimIds: pipeline.claims.map((c) => c.id),
    sourceId: pipeline.source.id,
    impact,
    outcomesByAsset,
    performance: {
      inventorySize: inventory.length,
      durationMs: impact.durationMs,
      recordsPerMs:
        impact.durationMs > 0
          ? impact.records.length / impact.durationMs
          : impact.records.length,
    },
    limitations: [
      ...impact.limitations,
      "Demo elevates trust only for explanation visibility — not third-party certification",
      "Theoretical Module-LWE claim never yields CONFIRMED_APPLICABILITY / production vulnerability",
    ],
  };
}

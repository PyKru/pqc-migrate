/**
 * End-to-end ingestion → assessment → applicability pipeline.
 * Does not declare production vulnerabilities from unverified research.
 */
import path from "node:path";
import { seedStandardCatalog } from "./catalog";
import {
  assessAttack,
  type AttackAssessmentResult,
} from "./attack-assessment";
import {
  assertNoSilentFamilyApplicable,
  evaluateApplicability,
} from "./applicability";
import { extractClaims, ingestResearchSource } from "./ingest";
import { CriResearchStore } from "./store";
import type {
  ApplicabilityDetermination,
  AssetMatchInput,
  ExtractedClaimInput,
  IngestSourceInput,
  ResearchClaim,
  ResearchSource,
} from "./types";
import { CATALOG_SEEDS } from "./catalog";

export interface PipelineRunInput {
  storeRoot: string;
  repoRoot: string;
  source: IngestSourceInput;
  claims: ExtractedClaimInput[];
  assets: AssetMatchInput[];
  attack?: Parameters<typeof assessAttack>[1];
  seedCatalog?: boolean;
}

export interface PipelineRunResult {
  source: ResearchSource;
  claims: ResearchClaim[];
  attack?: AttackAssessmentResult;
  determinations: ApplicabilityDetermination[];
  warnings: string[];
  limitations: string[];
  storeRoot: string;
}

export function createCriStore(
  storeRoot: string,
  opts?: { seedCatalog?: boolean },
): CriResearchStore {
  const store = new CriResearchStore(storeRoot);
  if (opts?.seedCatalog !== false) seedStandardCatalog(store);
  return store;
}

export function runResearchIntelligencePipeline(
  input: PipelineRunInput,
): PipelineRunResult {
  const store = createCriStore(input.storeRoot, {
    seedCatalog: input.seedCatalog,
  });
  const warnings: string[] = [];
  const limitations: string[] = [
    "Research inputs remain quarantined / ASSERTED_UNVERIFIED until independent verification",
    "No automatic vulnerability declaration from unverified research",
    "Family-level matches never silently establish parameter-specific vulnerability",
    "Theoretical/asymptotic results are not promoted to practical exploitability",
    "OrganizationalApplicability / Phase 3 not authorized in this slice",
    "CRI-00 residual disposition remains on external organizational decision hold",
  ];

  const ingested = ingestResearchSource(store, input.repoRoot, input.source);
  warnings.push(...ingested.warnings);

  const extracted = extractClaims(
    store,
    ingested.source.id,
    input.claims,
  );

  let attack: AttackAssessmentResult | undefined;
  if (input.attack) {
    attack = assessAttack(store, {
      ...input.attack,
      claimId: input.attack.claimId || extracted.claims[0]?.id,
    });
    warnings.push(...attack.refusedPromotions.map((r) => `promotion-guard: ${r}`));
  } else if (extracted.claims[0]) {
    // Default attack assessment from claim attack model if present
    const claim = extracted.claims[0];
    attack = assessAttack(store, {
      claimId: claim.id,
      attackModelId: claim.attackModelId ?? CATALOG_SEEDS.amClassicalAsymp,
      mathematicalResult: claim.dimensions.find(
        (d) => d.code === "DIM_MATHEMATICAL_RESULT",
      )
        ? {
            value:
              claim.dimensions.find((d) => d.code === "DIM_MATHEMATICAL_RESULT")!
                .value ?? "stated",
            epistemicState: claim.dimensions.find(
              (d) => d.code === "DIM_MATHEMATICAL_RESULT",
            )!.epistemicState,
          }
        : undefined,
      asymptotic: claim.dimensions.find((d) => d.code === "DIM_ASYMPTOTIC")
        ? {
            asymptoticClass:
              claim.dimensions.find((d) => d.code === "DIM_ASYMPTOTIC")!.value ??
              "stated",
            epistemicState: claim.dimensions.find(
              (d) => d.code === "DIM_ASYMPTOTIC",
            )!.epistemicState,
          }
        : undefined,
    });
    warnings.push(...attack.refusedPromotions.map((r) => `promotion-guard: ${r}`));
  }

  const allDeterminations: ApplicabilityDetermination[] = [];
  for (const claim of extracted.claims) {
    const { determinations } = evaluateApplicability(store, {
      claimId: claim.id,
      targets: input.assets,
      attackModelId: claim.attackModelId,
    });
    assertNoSilentFamilyApplicable(determinations);
    allDeterminations.push(...determinations);
  }

  return {
    source: ingested.source,
    claims: extracted.claims,
    attack,
    determinations: allDeterminations,
    warnings,
    limitations,
    storeRoot: path.resolve(input.storeRoot),
  };
}

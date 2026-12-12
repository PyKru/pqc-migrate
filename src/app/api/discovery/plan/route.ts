/**
 * R9 honesty surface — Discovery→CBOM→Assess→Plan (R1 bridge).
 * Planning ≠ execution; ADR 0002 non-merge.
 */
import { NextResponse } from "next/server";
import {
  assessAndPlanFromDiscoveryInventory,
  runDiscovery,
} from "../../../../../discovery";
import {
  assertDiscoveryHonestyApiTexts,
  DEFAULT_PLAN_COLLECTORS,
  DISCOVERY_HONESTY_API_ID,
  DISCOVERY_HONESTY_BANNERS,
  resolveCollectors,
  resolveRiskPosture,
  resolveWorkspacePath,
} from "@/lib/discovery-honesty-api";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    path?: string;
    collectors?: string[] | string;
    posture?: string;
  };

  const pathResult = resolveWorkspacePath(body.path);
  if (!pathResult.ok) {
    return NextResponse.json(
      { error: pathResult.error },
      { status: pathResult.status },
    );
  }
  const postureResult = resolveRiskPosture(body.posture);
  if (!postureResult.ok) {
    return NextResponse.json(
      { error: postureResult.error },
      { status: postureResult.status },
    );
  }
  const collectorsResult = resolveCollectors(
    body.collectors,
    DEFAULT_PLAN_COLLECTORS,
  );
  if (!collectorsResult.ok) {
    return NextResponse.json(
      { error: collectorsResult.error },
      { status: collectorsResult.status },
    );
  }

  try {
    const inventory = await runDiscovery({
      filesystemRoots: [pathResult.root],
      includeCollectors: collectorsResult.ids,
    });
    const result = assessAndPlanFromDiscoveryInventory(inventory, {
      rootPath: pathResult.root,
      riskPosture: postureResult.riskPosture,
    });

    const honestyBanners = [
      DISCOVERY_HONESTY_BANNERS.planning,
      DISCOVERY_HONESTY_BANNERS.tlsDeclared,
      DISCOVERY_HONESTY_BANNERS.dualInventory,
    ];
    const limitations = [
      "Local/offline Discovery→CBOM→Assess→Plan spine only",
      "Planning ≠ execution; no production mutation authorization",
      "Does not merge Model A/B inventories (ADR 0002)",
      "Not CONTINUOUS_INGESTION_READY; not org CONFIRMED; not live estate complete",
    ];
    assertDiscoveryHonestyApiTexts({ honestyBanners, limitations });

    return NextResponse.json({
      apiId: DISCOVERY_HONESTY_API_ID,
      surface: "discovery-plan",
      honestyBanners,
      goldenPathId: result.goldenPathId,
      mergesDualInventory: result.mergesDualInventory,
      planningImpliesExecution: result.planningImpliesExecution,
      postureBanner: result.assessment.postureBanner,
      riskPosture: result.assessment.riskPosture,
      correlatedAssetIds: result.correlatedAssetIds,
      inventoryAssetCount: result.inventory.assets.length,
      planWaveCount: result.plan.sequence.length,
      assessmentOrganizationScore: result.assessment.organizationScore,
      limitations,
      assessment: result.assessment,
      plan: result.plan,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

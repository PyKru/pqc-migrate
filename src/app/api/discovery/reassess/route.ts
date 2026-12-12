/**
 * R7 honesty surface — Discovery local reassessment (plan + optional RI).
 * Never CONTINUOUS_INGESTION_READY; ADR 0002 non-merge; path/collector fail-closed.
 */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  assertDiscoveryReassessHonesty,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  reassessDiscoveryInventory,
  runDiscovery,
} from "../../../../../discovery";
import {
  assertDiscoveryHonestyApiTexts,
  DEFAULT_REASSESS_COLLECTORS,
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
    includeRi?: boolean;
    authorizeRiFeed?: string;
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
    DEFAULT_REASSESS_COLLECTORS,
  );
  if (!collectorsResult.ok) {
    return NextResponse.json(
      { error: collectorsResult.error },
      { status: collectorsResult.status },
    );
  }

  const includeRi = body.includeRi === true;

  try {
    const inventory = await runDiscovery({
      filesystemRoots: [pathResult.root],
      includeCollectors: collectorsResult.ids,
    });
    const storeRoot = includeRi
      ? mkdtempSync(path.join(tmpdir(), "pqc-discovery-reassess-api-"))
      : undefined;
    const result = reassessDiscoveryInventory(inventory, {
      rootPath: pathResult.root,
      riskPosture: postureResult.riskPosture,
      includeRi,
      authorizeRiskAnnotationFeed: body.authorizeRiFeed,
      repoRoot: process.cwd(),
      storeRoot,
    });
    assertDiscoveryReassessHonesty(result);

    const honestyBanners = [
      DISCOVERY_HONESTY_BANNERS.reassess,
      DISCOVERY_HONESTY_BANNERS.tlsDeclared,
      ...result.honestyBanners,
      DISCOVERY_HONESTY_BANNERS.dualInventory,
    ];
    const note = `Local reassess only; never claims ${CONTINUOUS_INGESTION_READY_FORBIDDEN}`;
    assertDiscoveryHonestyApiTexts({
      honestyBanners,
      limitations: result.limitations,
      note,
    });

    return NextResponse.json({
      apiId: DISCOVERY_HONESTY_API_ID,
      surface: "discovery-reassess",
      honestyBanners,
      reassessId: result.reassessId,
      reassessmentImpliesIngestionReady: result.reassessmentImpliesIngestionReady,
      continuousIngestionReady: result.continuousIngestionReady,
      readinessClaim: result.readinessClaim,
      organizationalConfirmed: result.organizationalConfirmed,
      mergesDualInventory: result.mergesDualInventory,
      planningImpliesExecution: result.planningImpliesExecution,
      forbiddenReadinessToken: result.forbiddenReadinessToken,
      inventoryAssetCount: result.inventoryAssetCount,
      planWaveCount: result.planWaveCount,
      correlatedAssetIds: result.correlatedAssetIds,
      goldenPathId: result.goldenPath.goldenPathId,
      includeRi,
      riBindingId: result.riBinding?.bindingId ?? null,
      riskFeedAuthorized: result.riBinding?.riskFeedAuthorized ?? false,
      authorizeRiFeedRequiredToken: AUTHORIZE_RI_RISK_ANNOTATION_FEED,
      // L-FEED-BODY: parity with POST /api/discovery/ri
      assessmentWithRiFeed: result.riBinding?.assessmentWithRiFeed ?? null,
      note,
      limitations: result.limitations,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

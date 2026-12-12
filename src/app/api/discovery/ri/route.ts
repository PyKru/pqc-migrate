/**
 * R9 honesty surface — Discovery→RI applicability (R2 bridge).
 * Lab quarantine; optional risk-feed YES gate.
 */
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  assertDiscoveryRiBindingHonesty,
  bindDiscoveryInventoryToRiApplicability,
  runDiscovery,
} from "../../../../../discovery";
import {
  assertDiscoveryHonestyApiTexts,
  DEFAULT_RI_COLLECTORS,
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
    DEFAULT_RI_COLLECTORS,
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
    const storeRoot = mkdtempSync(
      path.join(tmpdir(), "pqc-discovery-ri-api-"),
    );
    const result = bindDiscoveryInventoryToRiApplicability(inventory, {
      rootPath: pathResult.root,
      repoRoot: process.cwd(),
      storeRoot,
      riskPosture: postureResult.riskPosture,
      authorizeRiskAnnotationFeed: body.authorizeRiFeed,
    });
    assertDiscoveryRiBindingHonesty(result);

    const honestyBanners = [
      DISCOVERY_HONESTY_BANNERS.ri,
      DISCOVERY_HONESTY_BANNERS.dualInventory,
    ];
    const limitations = [
      "Local/offline Discovery→RI applicability binding only",
      "Research trust remains quarantined unless independently elevated elsewhere",
      "Risk feed annotations require authorizeRiFeed=YES (display only)",
      "Does not merge Model A/B inventories (ADR 0002)",
      "Not CONTINUOUS_INGESTION_READY; not org CONFIRMED; no remote adapters",
    ];
    assertDiscoveryHonestyApiTexts({ honestyBanners, limitations });

    return NextResponse.json({
      apiId: DISCOVERY_HONESTY_API_ID,
      surface: "discovery-ri",
      honestyBanners,
      bindingId: result.bindingId,
      mergesDualInventory: result.mergesDualInventory,
      promotesToConfirmed: result.promotesToConfirmed,
      readinessClaim: result.readinessClaim,
      continuousIngestionReady: result.continuousIngestionReady,
      organizationalConfirmed: result.organizationalConfirmed,
      riskFeedAuthorized: result.riskFeedAuthorized,
      sourceTrustClass: result.sourceTrustClass,
      correlatedAssetIds: result.correlatedAssetIds,
      inventoryAssetCount: result.inventory.assets.length,
      determinationCount: result.determinations.length,
      authorizeRiFeedRequiredToken: AUTHORIZE_RI_RISK_ANNOTATION_FEED,
      limitations,
      riAnnotations: result.riAnnotations,
      assessmentWithRiFeed: result.assessmentWithRiFeed ?? null,
      goldenPathId: result.goldenPath?.goldenPathId ?? null,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 },
    );
  }
}

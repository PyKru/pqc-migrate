/**
 * CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — typed Model B → assess → plan bridge.
 *
 * Chains discovery inventory into assessment/planning via the shared-domain
 * planning projection. Does **not** merge Model A/B inventories (ADR 0002).
 * Planning ≠ execution; no production mutation authorization.
 */

import {
  assertPlanningProjectionHonesty,
  projectDiscoveryInventoryForPlanning,
  type DiscoveryPlanningProjectionResult,
} from "../../shared/domain/assets/discovery-planning-projection";
import {
  assessDiscovery,
  type AssessmentReport,
  type RiskPosture,
} from "../pqc_migration/assessment";
import {
  planFromAssessment,
  type MigrationPlan,
} from "../pqc_migration/planning";
import type { DiscoveryReport } from "../../migration/discovery";
import type { DiscoveryRunResult } from "./types";
import { discoveryInventoryToCbom } from "./cbom-bridge";
import {
  validateCbomAgainstOfficialSchema,
  type OfficialCbomValidationResult,
} from "../../core/interop/cbom/schema-validate";
import type { CbomDocument } from "../../core/interop/cbom/types";

export const CRI_DISCOVERY_PLAN_GOLDEN_PATH_ID =
  "CRI-DISCOVERY-PLAN-GOLDEN-PATH-01" as const;

export interface DiscoveryPlanGoldenPathOptions {
  rootPath: string;
  scannedAt?: string;
  riskPosture?: RiskPosture;
  /** Validate against pinned CycloneDX official schema (default true). */
  validateOfficialSchema?: boolean;
  failClosedOnConflicts?: boolean;
}

export interface DiscoveryPlanGoldenPathResult {
  goldenPathId: typeof CRI_DISCOVERY_PLAN_GOLDEN_PATH_ID;
  inventory: DiscoveryRunResult;
  cbom: CbomDocument;
  cbomSchema: OfficialCbomValidationResult | { ok: true; skipped: true };
  projection: DiscoveryPlanningProjectionResult;
  assessment: AssessmentReport;
  plan: MigrationPlan;
  /** assetIds that survived inventory → CBOM → assessment → plan. */
  correlatedAssetIds: string[];
  mergesDualInventory: false;
  planningImpliesExecution: false;
}

/**
 * Construct assessment + plan from a real Model B discovery inventory.
 * Downstream stages consume projected subjects whose ids correlate to
 * inventory assetIds / CBOM bom-refs — not unrelated hand-built fixtures.
 */
export function assessAndPlanFromDiscoveryInventory(
  inventory: DiscoveryRunResult,
  options: DiscoveryPlanGoldenPathOptions,
): DiscoveryPlanGoldenPathResult {
  if (inventory.kind !== "pqc-migrate-discovery-inventory") {
    throw new Error(
      "assessAndPlanFromDiscoveryInventory requires Model B inventory",
    );
  }

  const cbom = discoveryInventoryToCbom(inventory);
  const validateOfficial = options.validateOfficialSchema !== false;
  const cbomSchema: OfficialCbomValidationResult | { ok: true; skipped: true } =
    validateOfficial
      ? validateCbomAgainstOfficialSchema(cbom)
      : { ok: true, skipped: true };

  if (validateOfficial && "authoritative" in cbomSchema && !cbomSchema.ok) {
    const errs = cbomSchema.issues
      .slice(0, 5)
      .map((e) => e.message)
      .join("; ");
    throw new Error(`CBOM official schema validation failed: ${errs}`);
  }

  const projection = projectDiscoveryInventoryForPlanning(inventory.assets, {
    rootPath: options.rootPath,
    scannedAt: options.scannedAt ?? inventory.finishedAt,
    failClosedOnConflicts: options.failClosedOnConflicts,
  });
  assertPlanningProjectionHonesty(projection);

  // Structural cast: projection emits PlanningProjectedDiscoveryReport compatible
  // with DiscoveryReport (same fields; confidence excludes "confirmed").
  const discovery = projection.discovery as unknown as DiscoveryReport;
  const assessment = assessDiscovery(discovery, undefined, undefined, {
    riskPosture: options.riskPosture ?? "baseline",
  });
  const plan = planFromAssessment(discovery, assessment, {
    riskPosture: options.riskPosture ?? assessment.riskPosture,
  });

  const inventoryIds = new Set(inventory.assets.map((a) => a.assetId));
  const cbomDiscoveryRefs = new Set(
    (cbom.components ?? [])
      .map((c) => c["bom-ref"])
      .filter(
        (r): r is string =>
          typeof r === "string" && r.startsWith("pqcmigrate:discovery:"),
      )
      .map((r) => r.slice("pqcmigrate:discovery:".length)),
  );

  for (const c of projection.correlations) {
    const id = c.modelBAssetId;
    if (!inventoryIds.has(id)) {
      throw new Error(`projection correlation missing from inventory: ${id}`);
    }
    if (!cbomDiscoveryRefs.has(id)) {
      throw new Error(`projection correlation missing from CBOM bom-ref: ${id}`);
    }
  }

  const planWindow = assessment.assets.slice(0, 20);
  const correlatedAssetIds: string[] = [];
  for (const asset of planWindow) {
    if (!inventoryIds.has(asset.dependencyId)) {
      throw new Error(
        `assessment dependencyId not from discovery inventory: ${asset.dependencyId}`,
      );
    }
    if (!cbomDiscoveryRefs.has(asset.dependencyId)) {
      throw new Error(
        `assessment dependencyId missing CBOM bom-ref: ${asset.dependencyId}`,
      );
    }
    if (!plan.sequence.some((s) => s.dependencyId === asset.dependencyId)) {
      throw new Error(
        `plan missing assessment dependencyId: ${asset.dependencyId}`,
      );
    }
    correlatedAssetIds.push(asset.dependencyId);
  }

  return {
    goldenPathId: CRI_DISCOVERY_PLAN_GOLDEN_PATH_ID,
    inventory,
    cbom,
    cbomSchema,
    projection,
    assessment,
    plan,
    correlatedAssetIds: [...new Set(correlatedAssetIds)].sort(),
    mergesDualInventory: false,
    planningImpliesExecution: false,
  };
}

/**
 * CBOM-EX-004 — Inventory → wire → DTO field-fidelity scorer.
 *
 * Scores explicit Wire→DTO enrichments (EX-002 + identity axes) against Model B
 * inventory without reconstructing Model B or inventing missing fields.
 * Lives in discovery capability (not core/interop) to avoid layer inversion.
 */
import { ingestCbom } from "../../core/interop/cbom/ingest";
import type {
  CbomIngestedAsset,
  CbomSpecVersion,
} from "../../core/interop/cbom/types";
import { discoveryInventoryToCbom } from "./cbom-bridge";
import type { CryptographicAsset, DiscoveryRunResult } from "./types";

export const CBOM_FIELD_FIDELITY_CYCLE_ID = "CBOM-EX-004" as const;

export type CbomFieldFidelityAxis =
  | "discoveryAssetId"
  | "observationKind"
  | "observationIds"
  | "fingerprintSha256"
  | "relatedDiscoveryAssetIds"
  | "dependsOnBomRefs"
  | "evidenceSlotCount"
  | "evidenceSlotObservationIds"
  | "confidencePolicy"
  | "privateKeysNever";

export interface CbomFieldFidelityFinding {
  axis: CbomFieldFidelityAxis;
  assetId: string;
  ok: boolean;
  detail: string;
}

export interface CbomFieldFidelityReport {
  cycleId: typeof CBOM_FIELD_FIDELITY_CYCLE_ID;
  ok: boolean;
  scoredAssets: number;
  findings: CbomFieldFidelityFinding[];
}

function sortedEq(a: string[] | undefined, b: string[] | undefined): boolean {
  const aa = [...(a ?? [])].sort();
  const bb = [...(b ?? [])].sort();
  return JSON.stringify(aa) === JSON.stringify(bb);
}

function expectedDependsOn(
  asset: CryptographicAsset,
  knownAssetIds: Set<string>,
): string[] {
  const deps: string[] = [];
  for (const id of asset.relatedAssetIds ?? []) {
    if (knownAssetIds.has(id) && id !== asset.assetId) {
      deps.push(`pqcmigrate:discovery:${id}`);
    }
  }
  return [...new Set(deps)].sort();
}

function scoreAsset(
  asset: CryptographicAsset,
  dto: CbomIngestedAsset | undefined,
  knownAssetIds: Set<string>,
  exportJson: string,
): CbomFieldFidelityFinding[] {
  const findings: CbomFieldFidelityFinding[] = [];
  const id = asset.assetId;

  if (!dto) {
    findings.push({
      axis: "discoveryAssetId",
      assetId: id,
      ok: false,
      detail: "missing ingested DTO for inventory asset",
    });
    return findings;
  }

  findings.push({
    axis: "discoveryAssetId",
    assetId: id,
    ok: dto.discoveryAssetId === asset.assetId,
    detail: `dto=${dto.discoveryAssetId ?? "∅"} inventory=${asset.assetId}`,
  });

  findings.push({
    axis: "observationKind",
    assetId: id,
    ok: dto.observationKind === asset.observationKind,
    detail: `dto=${dto.observationKind ?? "∅"} inventory=${asset.observationKind}`,
  });

  findings.push({
    axis: "observationIds",
    assetId: id,
    ok: sortedEq(dto.observationIds, asset.observationIds),
    detail: `dto=${(dto.observationIds ?? []).join(",") || "∅"} inventory=${(asset.observationIds ?? []).join(",") || "∅"}`,
  });

  if (asset.fingerprintSha256) {
    findings.push({
      axis: "fingerprintSha256",
      assetId: id,
      ok: dto.fingerprintSha256 === asset.fingerprintSha256,
      detail: `dto=${dto.fingerprintSha256 ?? "∅"}`,
    });
  } else {
    findings.push({
      axis: "fingerprintSha256",
      assetId: id,
      ok: dto.fingerprintSha256 === undefined,
      detail: "inventory has no fingerprint — DTO must not invent",
    });
  }

  const expectedRelated = [...new Set(asset.relatedAssetIds ?? [])]
    .filter(Boolean)
    .sort();
  findings.push({
    axis: "relatedDiscoveryAssetIds",
    assetId: id,
    ok:
      expectedRelated.length === 0
        ? dto.relatedDiscoveryAssetIds === undefined ||
          dto.relatedDiscoveryAssetIds.length === 0
        : sortedEq(dto.relatedDiscoveryAssetIds, expectedRelated),
    detail: `dto=${(dto.relatedDiscoveryAssetIds ?? []).join(",") || "∅"}`,
  });

  const expectedDeps = expectedDependsOn(asset, knownAssetIds);
  const actualDeps = [...(dto.dependsOnBomRefs ?? [])].filter((r) =>
    r.startsWith("pqcmigrate:discovery:"),
  );
  findings.push({
    axis: "dependsOnBomRefs",
    assetId: id,
    ok: expectedDeps.every((d) => actualDeps.includes(d)),
    detail: `expected discovery deps ${expectedDeps.join(",") || "∅"}; actual ${actualDeps.join(",") || "∅"}`,
  });

  const expectedSlots = asset.evidence.length;
  findings.push({
    axis: "evidenceSlotCount",
    assetId: id,
    ok: (dto.evidenceSlots?.length ?? 0) === expectedSlots,
    detail: `dto=${dto.evidenceSlots?.length ?? 0} inventory=${expectedSlots}`,
  });

  const inventoryObs = new Set(asset.observationIds ?? []);
  const slotObs = (dto.evidenceSlots ?? [])
    .map((s) => s.observationId)
    .filter((x): x is string => Boolean(x));
  findings.push({
    axis: "evidenceSlotObservationIds",
    assetId: id,
    ok: inventoryObs.size === 0 || slotObs.every((o) => inventoryObs.has(o)),
    detail: "slot observationIds subset of inventory observationIds",
  });

  findings.push({
    axis: "confidencePolicy",
    assetId: id,
    ok:
      expectedSlots === 0
        ? true
        : dto.confidencePolicy === "per-evidence-only" &&
          dto.confidence === "unverified",
    detail: `policy=${dto.confidencePolicy ?? "∅"} confidence=${dto.confidence}`,
  });

  findings.push({
    axis: "privateKeysNever",
    assetId: id,
    ok: !/BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/i.test(exportJson),
    detail: "export JSON must not contain private key PEM",
  });

  return findings;
}

/**
 * Score discovery inventory → CBOM → ingest DTO field fidelity.
 * Companion algorithm components (non-inventory bom-refs) are ignored.
 */
export function scoreDiscoveryCbomFieldFidelity(
  inventory: DiscoveryRunResult,
  options?: { specVersion?: CbomSpecVersion },
): CbomFieldFidelityReport {
  const doc = discoveryInventoryToCbom(inventory, options);
  const exportJson = JSON.stringify(doc);
  const ingested = ingestCbom(doc);
  const byAssetId = new Map<string, CbomIngestedAsset>();
  for (const a of ingested.assets) {
    if (a.discoveryAssetId) byAssetId.set(a.discoveryAssetId, a);
  }
  const known = new Set(inventory.assets.map((a) => a.assetId));
  const findings: CbomFieldFidelityFinding[] = [];
  for (const asset of inventory.assets) {
    findings.push(
      ...scoreAsset(asset, byAssetId.get(asset.assetId), known, exportJson),
    );
  }
  return {
    cycleId: CBOM_FIELD_FIDELITY_CYCLE_ID,
    ok: findings.every((f) => f.ok) && ingested.ok,
    scoredAssets: inventory.assets.length,
    findings,
  };
}

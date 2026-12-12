/**
 * CRI-COLLECT-05 — deterministic multi-observation CBOM aggregation helpers.
 *
 * Closes CL-06 / K2-06 (first-bridged-only break). Preserves every evidence
 * row, refuses confidence elevation / trust-class upgrade, and emits
 * relationships only from evidence-backed relatedAssetIds / signature refs.
 * CycloneDX 1.6 namespaced properties — no schema version bump.
 */

import type { CbomProperty } from "../../core/interop/cbom/types";
import type { CryptographicAsset, DiscoveryEvidence } from "./types";

export const CBOM_AGGREGATION_CONTRACT_ID = "CRI-COLLECT-05" as const;
export const CBOM_CONFIDENCE_POLICY = "per-evidence-only" as const;

export interface OrderedEvidence {
  index: number;
  evidence: DiscoveryEvidence;
  /** Best-effort observation id alignment (inventory order / equal length). */
  observationId?: string;
}

function empty(s: string | undefined): string {
  return s ?? "";
}

/**
 * Deterministic evidence sort key (aggregation-contract §3).
 */
export function evidenceSortKey(ev: DiscoveryEvidence): string {
  const tie = JSON.stringify({
    confidence: ev.confidence,
    observationKind: ev.observationKind,
    collectionSourceKind: ev.collectionSourceKind ?? "",
  });
  return [
    ev.collectorId,
    ev.observedAt,
    ev.sourceReference,
    empty(ev.contentFingerprint),
    empty(ev.sharedProvenance?.id),
    ev.method,
    tie,
  ].join("\u0001");
}

/**
 * Order all evidence rows — never drop unbridged or later collectors.
 */
export function orderEvidenceRows(
  asset: CryptographicAsset,
): OrderedEvidence[] {
  const indexed = asset.evidence.map((evidence, originalIndex) => ({
    evidence,
    originalIndex,
  }));
  indexed.sort((a, b) => {
    const ka = evidenceSortKey(a.evidence);
    const kb = evidenceSortKey(b.evidence);
    if (ka < kb) return -1;
    if (ka > kb) return 1;
    return a.originalIndex - b.originalIndex;
  });

  const obsIds = asset.observationIds ?? [];
  // When lengths match, pair by original inventory order before sort remap.
  const byOriginalObs = new Map<number, string>();
  if (obsIds.length === asset.evidence.length) {
    for (let i = 0; i < obsIds.length; i++) {
      byOriginalObs.set(i, obsIds[i]!);
    }
  }

  return indexed.map((row, index) => ({
    index,
    evidence: row.evidence,
    observationId: byOriginalObs.get(row.originalIndex),
  }));
}

/**
 * Emit per-evidence namespaced properties. No first-row break; no max confidence.
 */
export function emitEvidenceProperties(
  ordered: OrderedEvidence[],
): CbomProperty[] {
  const props: CbomProperty[] = [
    { name: "pqcmigrate:evidenceCount", value: String(ordered.length) },
    {
      name: "pqcmigrate:bridgedEvidenceCount",
      value: String(
        ordered.filter((o) => Boolean(o.evidence.sharedProvenance)).length,
      ),
    },
    {
      name: "pqcmigrate:confidencePolicy",
      value: CBOM_CONFIDENCE_POLICY,
    },
  ];

  for (const { index: i, evidence: ev, observationId } of ordered) {
    const p = (suffix: string, value: string): void => {
      props.push({ name: `pqcmigrate:evidence.${i}.${suffix}`, value });
    };

    p("collectorId", ev.collectorId);
    p("collectorVersion", ev.collectorVersion);
    p("observationKind", ev.observationKind);
    p("method", ev.method);
    p("sourceReference", ev.sourceReference);
    p("confidence", String(ev.confidence));
    p("bridged", ev.sharedProvenance ? "true" : "false");

    if (ev.confidenceBand) p("confidenceBand", ev.confidenceBand);
    if (ev.collectionSourceKind) {
      p("collectionSourceKind", ev.collectionSourceKind);
    }
    if (ev.contentFingerprint) {
      p("contentFingerprint", ev.contentFingerprint);
    }
    if (observationId) p("observationId", observationId);

    if (ev.sharedProvenance) {
      const prov = ev.sharedProvenance;
      p("sharedProvenanceId", prov.id);
      p("sharedProvenanceSourceKind", prov.sourceKind);
      // Verbatim trust class — never elevate quarantined/unknown/unbridged.
      p("sharedEvidenceTrustClass", prov.evidence.trustClass);
      p("sharedEvidenceDigestSha256", prov.evidence.digest.hex);
    }
  }

  return props;
}

/**
 * Emit sorted discovery relatedAssetIds as a namespaced property so Wire→DTO
 * ingest can recover evidence-backed associations without inventing edges.
 * Empty / absent → no property (no silent invent).
 */
export function emitRelatedAssetIdProperties(
  relatedAssetIds: string[] | undefined,
): CbomProperty[] {
  const ids = [...new Set((relatedAssetIds ?? []).filter(Boolean))].sort();
  if (ids.length === 0) return [];
  return [{ name: "pqcmigrate:relatedAssetIds", value: ids.join(",") }];
}

/**
 * Evidence-backed dependency targets for an asset component.
 * Only includes refs that exist in `knownBomRefs`.
 */
export function evidenceBackedDependsOn(input: {
  asset: CryptographicAsset;
  assetBomRef: string;
  signatureAlgorithmRef?: string;
  knownBomRefs: ReadonlySet<string>;
}): string[] {
  const deps = new Set<string>();
  for (const relatedId of input.asset.relatedAssetIds ?? []) {
    const ref = `pqcmigrate:discovery:${relatedId}`;
    if (ref !== input.assetBomRef && input.knownBomRefs.has(ref)) {
      deps.add(ref);
    }
  }
  if (
    input.signatureAlgorithmRef &&
    input.knownBomRefs.has(input.signatureAlgorithmRef)
  ) {
    deps.add(input.signatureAlgorithmRef);
  }
  return [...deps].sort();
}

/** Stable lexicographic sort of bom-refs. */
export function sortByBomRef<T extends { "bom-ref": string }>(items: T[]): T[] {
  return [...items].sort((a, b) =>
    a["bom-ref"] < b["bom-ref"] ? -1 : a["bom-ref"] > b["bom-ref"] ? 1 : 0,
  );
}

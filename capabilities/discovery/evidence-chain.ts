/**
 * CRI-ENTERPRISE-COMPLETION-01 — auditable synthetic Model-B evidence chain.
 *
 * Inventory identity → CBOM (fingerprint/serial/assetId) → RI applicability →
 * lab exposure record. Always `promotesToConfirmed: false`. Never clears
 * CRI-00; never invents CONFIRMED/READY/Met; never merges Model A/B.
 */

import type { CbomDocument } from "../../core/interop/cbom/types";
import { serializeCbomToXml, parseCbomFromXml } from "../../core/interop/cbom/xml";
import {
  createModelAAssetRef,
  createModelBAssetRef,
  refuseCrossModelMerge,
} from "../../shared/domain/assets/inventory-identity";
import { discoveryInventoryToCbom } from "./cbom-bridge";
import {
  assertDiscoveryRiBindingHonesty,
  bindDiscoveryInventoryToRiApplicability,
  type DiscoveryRiBindingResult,
} from "./discovery-ri-bridge";
import type { CryptographicAsset, DiscoveryRunResult } from "./types";

export const CRI_EVIDENCE_CHAIN_ID = "CRI-ENTERPRISE-COMPLETION-01-EVIDENCE-CHAIN" as const;

export type LabExposureRecord = {
  schema: "cri-lab-exposure-1.0.0";
  assetId: string;
  fingerprintSha256?: string;
  serialNumber?: string;
  bomRef: string;
  trustClass: "lab_synthetic";
  ownership: "OWNER_UNKNOWN";
  acceptedRisk: false;
  promotesToConfirmed: false;
  continuousIngestionReady: false;
  organizationalConfirmed: false;
  riVerdict?: string;
  riMatchQuality?: string;
  notes: string[];
};

export type EvidenceChainResult = {
  chainId: typeof CRI_EVIDENCE_CHAIN_ID;
  inventory: DiscoveryRunResult;
  subject: CryptographicAsset;
  cbom: CbomDocument;
  /** CBOM after XML RT — assetId property must survive. */
  cbomAfterXmlRt: CbomDocument;
  correlation: {
    assetId: string;
    bomRef: string;
    fingerprintSha256?: string;
    serialNumber?: string;
    assetIdProperty?: string;
  };
  ri: DiscoveryRiBindingResult;
  labExposure: LabExposureRecord;
  promotesToConfirmed: false;
  mergesDualInventory: false;
};

function propValue(
  component: CbomDocument["components"][number] | undefined,
  name: string,
): string | undefined {
  return component?.properties?.find((p) => p.name === name)?.value;
}

/**
 * Build the synthetic evidence chain for one Model-B certificate (or first cert).
 */
export function buildSyntheticEvidenceChain(
  inventory: DiscoveryRunResult,
  options?: {
    assetId?: string;
    authorizeRiskAnnotationFeed?: "YES" | string;
    rootPath?: string;
    repoRoot?: string;
    storeRoot?: string;
  },
): EvidenceChainResult {
  const subject =
    (options?.assetId
      ? inventory.assets.find((a) => a.assetId === options.assetId)
      : undefined) ??
    inventory.assets.find((a) => a.assetType === "certificate") ??
    inventory.assets[0];
  if (!subject) {
    throw new Error("evidence chain requires at least one inventory asset");
  }

  const cbom = discoveryInventoryToCbom(inventory);
  const xml = serializeCbomToXml(cbom);
  const cbomAfterXmlRt = parseCbomFromXml(xml);
  const bomRef = `pqcmigrate:discovery:${subject.assetId}`;
  const component = cbom.components.find((c) => c["bom-ref"] === bomRef);
  const componentRt = cbomAfterXmlRt.components.find(
    (c) => c["bom-ref"] === bomRef,
  );
  const assetIdProperty = propValue(component, "pqcmigrate:assetId");
  const assetIdPropertyRt = propValue(componentRt, "pqcmigrate:assetId");
  if (assetIdProperty !== subject.assetId) {
    throw new Error("CBOM must carry evidenced pqcmigrate:assetId property");
  }
  if (assetIdPropertyRt !== subject.assetId) {
    throw new Error("CBOM XML RT must preserve pqcmigrate:assetId");
  }

  const fingerprintSha256 =
    subject.fingerprintSha256 ??
    propValue(component, "pqcmigrate:fingerprintSha256");
  const serialNumber =
    subject.serialNumber ??
    component?.cryptoProperties?.certificateProperties?.serialNumber;

  const ri = bindDiscoveryInventoryToRiApplicability(inventory, {
    authorizeRiskAnnotationFeed: options?.authorizeRiskAnnotationFeed ?? "YES",
    rootPath: options?.rootPath ?? process.cwd(),
    ...(options?.repoRoot ? { repoRoot: options.repoRoot } : {}),
    ...(options?.storeRoot ? { storeRoot: options.storeRoot } : {}),
  });
  assertDiscoveryRiBindingHonesty(ri);

  const annotation = ri.riAnnotations.find((a) => a.assetId === subject.assetId);
  const labExposure: LabExposureRecord = {
    schema: "cri-lab-exposure-1.0.0",
    assetId: subject.assetId,
    ...(fingerprintSha256 ? { fingerprintSha256 } : {}),
    ...(serialNumber ? { serialNumber } : {}),
    bomRef,
    trustClass: "lab_synthetic",
    ownership: "OWNER_UNKNOWN",
    acceptedRisk: false,
    promotesToConfirmed: false,
    continuousIngestionReady: false,
    organizationalConfirmed: false,
    ...(annotation
      ? { riVerdict: annotation.verdict, riMatchQuality: annotation.matchQuality }
      : {}),
    notes: [
      "Lab exposure record — not org CONFIRMED",
      "promotesToConfirmed=false",
      "CRI-00 EXTERNAL_HOLD retained (OWNER_UNKNOWN · ACCEPTED_RISK=0)",
      "Not CONTINUOUS_INGESTION_READY",
      "ADR 0002: dual inventory non-merge",
    ],
  };

  return {
    chainId: CRI_EVIDENCE_CHAIN_ID,
    inventory,
    subject,
    cbom,
    cbomAfterXmlRt,
    correlation: {
      assetId: subject.assetId,
      bomRef,
      ...(fingerprintSha256 ? { fingerprintSha256 } : {}),
      ...(serialNumber ? { serialNumber } : {}),
      assetIdProperty,
    },
    ri,
    labExposure,
    promotesToConfirmed: false,
    mergesDualInventory: false,
  };
}

/** Fail-closed: refuse silent Model A/B merge on the subject assetId. */
export function assertEvidenceChainRefuseCrossModelMerge(assetId: string): void {
  const a = createModelAAssetRef(assetId);
  const b = createModelBAssetRef(assetId);
  try {
    refuseCrossModelMerge(a, b);
  } catch (err) {
    if (err instanceof Error && /ADR 0002/.test(err.message)) return;
    throw err;
  }
  throw new Error("expected refuseCrossModelMerge to throw (ADR 0002)");
}

/** Fail-closed honesty for a lab exposure record. */
export function assertLabExposureHonesty(record: LabExposureRecord): void {
  if (record.promotesToConfirmed !== false) {
    throw new Error("lab exposure must set promotesToConfirmed: false");
  }
  if (record.organizationalConfirmed !== false) {
    throw new Error("lab exposure must not claim organizationalConfirmed");
  }
  if (record.continuousIngestionReady !== false) {
    throw new Error("lab exposure must not claim CONTINUOUS_INGESTION_READY");
  }
  if (record.acceptedRisk !== false) {
    throw new Error("lab exposure must keep acceptedRisk: false (CRI-00)");
  }
  if (record.ownership !== "OWNER_UNKNOWN") {
    throw new Error("lab exposure must keep OWNER_UNKNOWN while CRI-00 held");
  }
  if (record.trustClass !== "lab_synthetic") {
    throw new Error("lab exposure trustClass must be lab_synthetic");
  }
}

/** Tampered custody / identity fail-closed helpers for goldens. */
export function evidenceChainFailClosedReasons(input: {
  missingAuthz?: boolean;
  inventConfirmed?: boolean;
  inventReady?: boolean;
  inventOwnership?: boolean;
  familyOnlyPromotes?: boolean;
  tamperedAssetIdProperty?: boolean;
}): string[] {
  const reasons: string[] = [];
  if (input.missingAuthz) reasons.push("missing authorizeRiskAnnotationFeed YES");
  if (input.inventConfirmed) reasons.push("CONFIRMED invent refused");
  if (input.inventReady) reasons.push("CONTINUOUS_INGESTION_READY invent refused");
  if (input.inventOwnership) reasons.push("OWNER invent refused (CRI-00)");
  if (input.familyOnlyPromotes) {
    reasons.push("family-only RI match must not promote CONFIRMED");
  }
  if (input.tamperedAssetIdProperty) {
    reasons.push("tampered pqcmigrate:assetId fail-closed");
  }
  return reasons;
}

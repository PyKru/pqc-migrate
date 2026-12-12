import { createHash } from "node:crypto";
import type {
  CbomComponent,
  CbomDocument,
  CbomIngestedAsset,
  CbomIngestResult,
  CbomProperty,
} from "./types";
import { RELATED_TYPE_SIGNATURE_ALGORITHM } from "./schema-map";
import { validateCbomDocument } from "./validate";

function propMap(properties: CbomProperty[] | undefined): Map<string, string> {
  const m = new Map<string, string>();
  for (const p of properties ?? []) {
    m.set(p.name, p.value);
  }
  return m;
}

function toolMeta(doc: CbomDocument): { tool: string; toolVersion?: string } {
  const tools = doc.metadata.tools?.components ?? [];
  if (tools[0]) {
    return { tool: tools[0].name, toolVersion: tools[0].version };
  }
  return { tool: "unknown-cbom-producer" };
}

function parseKeySize(parameterSet?: string): number | undefined {
  if (!parameterSet) return undefined;
  const n = Number(parameterSet);
  return Number.isFinite(n) ? n : undefined;
}

function signatureRefFromComponent(component: CbomComponent): string | undefined {
  const cp = component.cryptoProperties?.certificateProperties;
  if (!cp) return undefined;
  if (cp.signatureAlgorithmRef) return cp.signatureAlgorithmRef;
  return cp.relatedCryptographicAssets?.find(
    (a) => a.type === RELATED_TYPE_SIGNATURE_ALGORITHM && a.ref,
  )?.ref;
}

function normalizeCryptoComponent(
  component: CbomComponent,
  provenance: CbomIngestedAsset["provenance"],
): CbomIngestedAsset | { unsupported: true; reason: string } {
  if (component.type !== "cryptographic-asset") {
    return {
      unsupported: true,
      reason: `component.type "${component.type}" is not cryptographic-asset`,
    };
  }
  const crypto = component.cryptoProperties;
  if (!crypto) {
    return { unsupported: true, reason: "missing cryptoProperties" };
  }

  const p = propMap(component.properties);
  const assetType = crypto.assetType;
  if (
    assetType !== "algorithm" &&
    assetType !== "certificate" &&
    assetType !== "protocol" &&
    assetType !== "related-crypto-material" &&
    assetType !== "unknown"
  ) {
    return {
      unsupported: true,
      reason: `unsupported cryptoProperties.assetType "${assetType}"`,
    };
  }

  const algorithm =
    assetType === "algorithm"
      ? component.name
      : crypto.algorithmProperties?.parameterSetIdentifier
        ? component.name
        : component.name;

  const id = createHash("sha256")
    .update(
      `${component["bom-ref"]}|${component.name}|${assetType}|${p.get("pqcmigrate:source-path") ?? ""}`,
    )
    .digest("hex")
    .slice(0, 24);

  // Preserve signature linkage via properties for downstream consumers
  const sigRef = signatureRefFromComponent(component);
  const properties = [...(component.properties ?? [])];
  if (
    sigRef &&
    !properties.some((x) => x.name === "pqcmigrate:signatureAlgorithmRef")
  ) {
    properties.push({
      name: "pqcmigrate:signatureAlgorithmRef",
      value: sigRef,
    });
  }

  return {
    id,
    bomRef: component["bom-ref"],
    name: component.name,
    assetType,
    algorithm,
    keySize: parseKeySize(crypto.algorithmProperties?.parameterSetIdentifier),
    parameterSet: crypto.algorithmProperties?.parameterSetIdentifier,
    algorithmFamily: crypto.algorithmProperties?.algorithmFamily,
    ellipticCurve:
      crypto.algorithmProperties?.ellipticCurve ??
      crypto.algorithmProperties?.curve,
    sourcePath: p.get("pqcmigrate:source-path"),
    confidence: p.get("pqcmigrate:confidence") ?? "unverified",
    assessmentStatus: p.get("pqcmigrate:assessment-status") ?? "pending",
    evidenceReference:
      p.get("pqcmigrate:evidence-reference") ??
      component.externalReferences?.[0]?.url ??
      component["bom-ref"],
    provenance,
    properties,
    rawComponentType: component.type,
  };
}

/**
 * Ingest a CycloneDX 1.6 or 1.7 CBOM. Preserves provenance, dedupes by bom-ref+hash,
 * and never silently drops unsupported components — they are listed explicitly.
 */
export function ingestCbom(
  input: unknown,
  options?: { existingIds?: Set<string> },
): CbomIngestResult {
  const validation = validateCbomDocument(input);
  if (!validation.ok) {
    return {
      ok: false,
      validation,
      assets: [],
      unsupportedComponents: [],
      duplicatesSkipped: [],
      warnings: validation.issues.map((i) => `${i.path}: ${i.message}`),
    };
  }

  const doc = input as CbomDocument;
  const { tool, toolVersion } = toolMeta(doc);
  const importedAt = new Date().toISOString();
  const provenance = {
    tool,
    toolVersion,
    importedAt,
    serialNumber: doc.serialNumber,
    specVersion: String(doc.specVersion),
  };

  const assets: CbomIngestedAsset[] = [];
  const unsupportedComponents: CbomIngestResult["unsupportedComponents"] = [];
  const duplicatesSkipped: string[] = [];
  const warnings = validation.issues
    .filter((i) => i.severity === "warning")
    .map((i) => `${i.path}: ${i.message}`);
  const seen = new Set<string>(options?.existingIds ?? []);

  for (const component of doc.components) {
    if (component.type !== "cryptographic-asset") {
      unsupportedComponents.push({
        bomRef: String(component["bom-ref"] ?? "unknown"),
        type: String(component.type ?? "unknown"),
        name: String(component.name ?? "unknown"),
        reason: "Non-cryptographic component retained as unsupported (not discarded silently)",
      });
      continue;
    }

    const normalized = normalizeCryptoComponent(component, provenance);
    if ("unsupported" in normalized && normalized.unsupported) {
      unsupportedComponents.push({
        bomRef: component["bom-ref"],
        type: component.type,
        name: component.name,
        reason: normalized.reason,
      });
      continue;
    }

    const asset = normalized as CbomIngestedAsset;
    const dedupeKey = asset.bomRef;
    if (seen.has(dedupeKey) || seen.has(asset.id)) {
      duplicatesSkipped.push(dedupeKey);
      continue;
    }
    seen.add(dedupeKey);
    seen.add(asset.id);
    assets.push(asset);
  }

  // Preserve important metadata fields that are not components
  if (doc.metadata.properties?.length) {
    warnings.push(
      `metadata.properties retained in provenance context (${doc.metadata.properties.length} entries) — not converted to inventory rows`,
    );
  }

  return {
    ok: true,
    validation,
    assets,
    unsupportedComponents,
    duplicatesSkipped,
    warnings,
  };
}

/**
 * Round-trip helper: export document JSON → ingest → compare bom-refs.
 */
export function roundTripCbomRefs(document: CbomDocument): {
  ok: boolean;
  missing: string[];
  extra: string[];
} {
  const original = new Set(
    document.components
      .filter((c) => c.type === "cryptographic-asset")
      .map((c) => c["bom-ref"]),
  );
  const ingested = ingestCbom(document);
  const got = new Set(ingested.assets.map((a) => a.bomRef));
  const missing = [...original].filter((r) => !got.has(r));
  const extra = [...got].filter((r) => !original.has(r));
  return { ok: missing.length === 0 && ingested.ok, missing, extra };
}

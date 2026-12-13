import { createHash } from "node:crypto";
import type {
  CbomComponent,
  CbomDocument,
  CbomEvidenceSlot,
  CbomIngestedAsset,
  CbomIngestResult,
  CbomProperty,
} from "./types";
import { RELATED_TYPE_SIGNATURE_ALGORITHM } from "./schema-map";
import { validateCbomDocument } from "./validate";

const EVIDENCE_PROP_RE = /^pqcmigrate:evidence\.(\d+)\.(.+)$/;

function propMap(properties: CbomProperty[] | undefined): Map<string, string> {
  const m = new Map<string, string>();
  for (const p of properties ?? []) {
    m.set(p.name, p.value);
  }
  return m;
}

/** Parse sorted discovery asset ids from pqcmigrate:relatedAssetIds. */
export function parseRelatedDiscoveryAssetIds(
  raw: string | undefined,
): string[] | undefined {
  return parseCommaList(raw);
}

/** Comma-separated list → sorted unique ids (or undefined if empty). */
export function parseCommaList(raw: string | undefined): string[] | undefined {
  if (!raw?.trim()) return undefined;
  const ids = [
    ...new Set(
      raw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ].sort();
  return ids.length > 0 ? ids : undefined;
}

const DISCOVERY_BOM_REF_RE = /^pqcmigrate:discovery:(.+)$/;

/** Extract Model B assetId from discovery bom-ref (never invents). */
export function parseDiscoveryAssetId(bomRef: string): string | undefined {
  const m = DISCOVERY_BOM_REF_RE.exec(bomRef);
  return m?.[1] || undefined;
}

/**
 * Parse COLLECT-05 indexed evidence slots from namespaced properties.
 * Does not invent slots; does not elevate trust classes.
 */
export function parseCollect05EvidenceSlots(
  properties: CbomProperty[] | undefined,
): CbomEvidenceSlot[] | undefined {
  const byIndex = new Map<number, CbomEvidenceSlot>();
  for (const p of properties ?? []) {
    const m = EVIDENCE_PROP_RE.exec(p.name);
    if (!m) continue;
    const index = Number(m[1]);
    const field = m[2]!;
    if (!Number.isFinite(index) || index < 0) continue;
    const slot = byIndex.get(index) ?? { index };
    switch (field) {
      case "collectorId":
        slot.collectorId = p.value;
        break;
      case "collectorVersion":
        slot.collectorVersion = p.value;
        break;
      case "observationKind":
        slot.observationKind = p.value;
        break;
      case "method":
        slot.method = p.value;
        break;
      case "sourceReference":
        slot.sourceReference = p.value;
        break;
      case "confidence":
        slot.confidence = p.value;
        break;
      case "bridged":
        slot.bridged = p.value === "true";
        break;
      case "confidenceBand":
        slot.confidenceBand = p.value;
        break;
      case "collectionSourceKind":
        slot.collectionSourceKind = p.value;
        break;
      case "contentFingerprint":
        slot.contentFingerprint = p.value;
        break;
      case "observationId":
        slot.observationId = p.value;
        break;
      case "sharedProvenanceId":
        slot.sharedProvenanceId = p.value;
        break;
      case "sharedProvenanceSourceKind":
        slot.sharedProvenanceSourceKind = p.value;
        break;
      case "sharedEvidenceTrustClass":
        slot.sharedEvidenceTrustClass = p.value;
        break;
      case "sharedEvidenceDigestSha256":
        slot.sharedEvidenceDigestSha256 = p.value;
        break;
      default:
        break;
    }
    byIndex.set(index, slot);
  }
  if (byIndex.size === 0) return undefined;
  return [...byIndex.values()].sort((a, b) => a.index - b.index);
}

function dependsOnMap(
  doc: CbomDocument,
): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const d of doc.dependencies ?? []) {
    if (!d.ref) continue;
    if (d.dependsOn?.length) {
      m.set(d.ref, [...new Set(d.dependsOn.filter(Boolean))].sort());
    }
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
  dependsOnBomRefs?: string[],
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

  const relatedDiscoveryAssetIds = parseRelatedDiscoveryAssetIds(
    p.get("pqcmigrate:relatedAssetIds"),
  );
  const evidenceSlots = parseCollect05EvidenceSlots(component.properties);
  const confidencePolicy = p.get("pqcmigrate:confidencePolicy");
  const discoveryAssetId = parseDiscoveryAssetId(component["bom-ref"]);
  const observationKind = p.get("pqcmigrate:observationKind");
  const observationIds = parseCommaList(p.get("pqcmigrate:observationIds"));
  const fingerprintSha256 = p.get("pqcmigrate:fingerprintSha256");
  const cipherSuiteNames = [
    ...new Set(
      (crypto.protocolProperties?.cipherSuites ?? [])
        .map((s) => s.name?.trim())
        .filter((n): n is string => Boolean(n)),
    ),
  ].sort();
  // CBOM-EX-018: posture props from namespaced wire only — never invent.
  const quantumClassification = p.get("pqcmigrate:quantumClassification");
  const migrationPriorityRaw = p.get("pqcmigrate:migrationPriority");
  const migrationPriorityParsed =
    migrationPriorityRaw !== undefined && migrationPriorityRaw !== ""
      ? Number(migrationPriorityRaw)
      : undefined;
  const migrationPriority =
    migrationPriorityParsed !== undefined &&
    Number.isFinite(migrationPriorityParsed)
      ? migrationPriorityParsed
      : undefined;
  const roles = parseCommaList(p.get("pqcmigrate:roles"));
  // CBOM-EX-020: algorithmProperties env/platform/security/functions — never invent.
  const ap = crypto.algorithmProperties;
  const executionEnvironment = ap?.executionEnvironment;
  const implementationPlatform = ap?.implementationPlatform;
  const cryptoFunctions = ap?.cryptoFunctions?.length
    ? [...ap.cryptoFunctions]
    : undefined;
  const classicalSecurityLevel = ap?.classicalSecurityLevel;
  const nistQuantumSecurityLevel = ap?.nistQuantumSecurityLevel;
  // CBOM-EX-029: detectionCategory + KEX namespaced props — never invent.
  const detectionCategory = p.get("pqcmigrate:detectionCategory");
  const negotiatedKeyExchange = p.get("pqcmigrate:negotiatedKeyExchange");
  const selectedKeyExchangeGroup = p.get("pqcmigrate:selectedKeyExchangeGroup");
  // CBOM-EX-031: certificate identity / validity / format Wire→DTO — never invent.
  const cp = crypto.certificateProperties;
  const subjectName = cp?.subjectName;
  const issuerName = cp?.issuerName;
  const notValidBefore = cp?.notValidBefore;
  const notValidAfter = cp?.notValidAfter;
  const certificateFormat = cp?.certificateFormat;
  // CBOM-EX-044: prefer certificateFileExtension; deprecated certificateExtension fallback.
  const certificateFileExtension =
    cp?.certificateFileExtension ?? cp?.certificateExtension;
  const certificateSerialNumber = cp?.serialNumber;
  // CBOM-EX-032: TLS handshake companions + discoverySources — never invent.
  const offeredKeyExchangeGroups = parseCommaList(
    p.get("pqcmigrate:offeredKeyExchangeGroups"),
  );
  const negotiatedSignatureScheme = p.get(
    "pqcmigrate:negotiatedSignatureScheme",
  );
  const handshakeCompleteness = p.get("pqcmigrate:handshakeCompleteness");
  const certificatePublicKeyAlgorithm =
    p.get("pqcmigrate:certificatePublicKeyAlgorithm") ??
    p.get("pqcmigrate:publicKeyAlgorithm");
  const discoverySources = parseCommaList(p.get("pqcmigrate:discoverySources"));
  // CBOM-EX-035: semantic companions — never invent.
  const algorithmMeaning = p.get("pqcmigrate:algorithmMeaning");
  const conflictsRaw = p.get("pqcmigrate:conflicts");
  const conflicts = conflictsRaw
    ? conflictsRaw
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;
  const certificateSignatureAlgorithm = p.get(
    "pqcmigrate:certificateSignatureAlgorithm",
  );
  const negotiatedCipher = p.get("pqcmigrate:negotiatedCipher");
  // CBOM-EX-039: component.description Wire→DTO — never invent.
  const description = component.description;
  // CBOM-EX-050: group/purl/licenses Wire→DTO — never invent.
  const group = component.group?.trim() || undefined;
  const purl = component.purl?.trim() || undefined;
  const licenses = component.licenses?.length
    ? component.licenses
        .map((lic) => ({
          ...(lic.id?.trim() ? { id: lic.id.trim() } : {}),
          ...(lic.name?.trim() ? { name: lic.name.trim() } : {}),
          ...(lic.expression?.trim()
            ? { expression: lic.expression.trim() }
            : {}),
        }))
        .filter((lic) => Boolean(lic.id || lic.name || lic.expression))
    : undefined;
  // CBOM-EX-047: supplier on wire → DTO when present — never invent.
  const supplier =
    component.supplier &&
    (component.supplier.name?.trim() || component.supplier.url?.trim())
      ? {
          ...(component.supplier.name?.trim()
            ? { name: component.supplier.name.trim() }
            : {}),
          ...(component.supplier.url?.trim()
            ? { url: component.supplier.url.trim() }
            : {}),
        }
      : undefined;
  // CBOM-EX-049: first externalRef hashes/properties Wire→DTO — never invent.
  const firstRef = component.externalReferences?.[0];
  const externalReferenceHashes = firstRef?.hashes?.length
    ? firstRef.hashes.map((h) => ({ alg: h.alg, content: h.content }))
    : undefined;
  const externalReferenceProperties = firstRef?.properties?.length
    ? firstRef.properties.map((p) => ({ name: p.name, value: p.value }))
    : undefined;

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
    // Estate path may set asset-level confidence; discovery COLLECT-05 does not —
    // leave "unverified" and retain per-slot confidence in evidenceSlots.
    confidence: p.get("pqcmigrate:confidence") ?? "unverified",
    assessmentStatus: p.get("pqcmigrate:assessment-status") ?? "pending",
    evidenceReference:
      p.get("pqcmigrate:evidence-reference") ??
      component.externalReferences?.[0]?.url ??
      component["bom-ref"],
    provenance,
    properties,
    rawComponentType: component.type,
    ...(dependsOnBomRefs?.length ? { dependsOnBomRefs } : {}),
    ...(relatedDiscoveryAssetIds ? { relatedDiscoveryAssetIds } : {}),
    ...(evidenceSlots ? { evidenceSlots } : {}),
    ...(confidencePolicy ? { confidencePolicy } : {}),
    ...(discoveryAssetId ? { discoveryAssetId } : {}),
    ...(observationKind ? { observationKind } : {}),
    ...(observationIds ? { observationIds } : {}),
    ...(fingerprintSha256 ? { fingerprintSha256 } : {}),
    ...(cipherSuiteNames.length > 0 ? { cipherSuiteNames } : {}),
    ...(quantumClassification ? { quantumClassification } : {}),
    ...(migrationPriority !== undefined ? { migrationPriority } : {}),
    ...(roles ? { roles } : {}),
    ...(executionEnvironment ? { executionEnvironment } : {}),
    ...(implementationPlatform ? { implementationPlatform } : {}),
    ...(cryptoFunctions ? { cryptoFunctions } : {}),
    ...(classicalSecurityLevel !== undefined
      ? { classicalSecurityLevel }
      : {}),
    ...(nistQuantumSecurityLevel !== undefined
      ? { nistQuantumSecurityLevel }
      : {}),
    ...(detectionCategory ? { detectionCategory } : {}),
    ...(negotiatedKeyExchange ? { negotiatedKeyExchange } : {}),
    ...(selectedKeyExchangeGroup ? { selectedKeyExchangeGroup } : {}),
    ...(subjectName ? { subjectName } : {}),
    ...(issuerName ? { issuerName } : {}),
    ...(notValidBefore ? { notValidBefore } : {}),
    ...(notValidAfter ? { notValidAfter } : {}),
    ...(certificateFormat ? { certificateFormat } : {}),
    ...(certificateFileExtension ? { certificateFileExtension } : {}),
    ...(certificateSerialNumber ? { certificateSerialNumber } : {}),
    ...(offeredKeyExchangeGroups ? { offeredKeyExchangeGroups } : {}),
    ...(negotiatedSignatureScheme ? { negotiatedSignatureScheme } : {}),
    ...(handshakeCompleteness ? { handshakeCompleteness } : {}),
    ...(certificatePublicKeyAlgorithm
      ? { certificatePublicKeyAlgorithm }
      : {}),
    ...(discoverySources ? { discoverySources } : {}),
    ...(algorithmMeaning ? { algorithmMeaning } : {}),
    ...(conflicts?.length ? { conflicts } : {}),
    ...(certificateSignatureAlgorithm
      ? { certificateSignatureAlgorithm }
      : {}),
    ...(negotiatedCipher ? { negotiatedCipher } : {}),
    ...(description ? { description } : {}),
    ...(group ? { group } : {}),
    ...(purl ? { purl } : {}),
    ...(licenses?.length ? { licenses } : {}),
    ...(supplier ? { supplier } : {}),
    ...(externalReferenceHashes ? { externalReferenceHashes } : {}),
    ...(externalReferenceProperties ? { externalReferenceProperties } : {}),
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
  const dependsOnByRef = dependsOnMap(doc);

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

    const normalized = normalizeCryptoComponent(
      component,
      provenance,
      dependsOnByRef.get(component["bom-ref"]),
    );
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

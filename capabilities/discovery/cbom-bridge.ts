/**
 * CRI-Discovery inventory → CycloneDX CBOM bridge — SoT after
 * CRI-TRANSFORM-01-B42 leaf extract (TX-P4-DISC eleventh reversible leaf).
 *
 * Default wire format is CycloneDX **1.7** (schema pin 1.7.2); pass
 * `specVersion: "1.6"` for backward-compatible emission.
 *
 * Extracted from `discovery/cbom-bridge.ts` (compatibility re-export retained at
 * old path). ADV-DISC-001: never substitute subject public-key for
 * signatureAlgorithmRef / relatedCryptographicAssets signature role.
 * ADV-DISC-008: emit schema-enum-safe primitives / functions / protocol types.
 * Does not merge Model A/B inventories (ADR 0002).
 *
 * CRI-COLLECT-05: multi-observation evidence-preserving aggregation (closes
 * CL-06 / K2-06 first-bridged-only). Holds unchanged.
 */

import { createHash } from "node:crypto";
import type {
  CbomComponent,
  CbomDependency,
  CbomDocument,
  CbomSpecVersion,
} from "../../core/interop/cbom/types";
import {
  CBOM_BOM_FORMAT,
  DEFAULT_CBOM_SPEC_VERSION,
} from "../../core/interop/cbom/types";
import {
  RELATED_TYPE_SIGNATURE_ALGORITHM,
  algorithmBomRef,
  mapCbomAlgorithmFamily,
  mapCbomCryptoFunctions,
  mapCbomEllipticCurve,
  mapCbomPrimitive,
  mapCbomProtocolType,
  primitiveForSpecVersion,
  protocolTypeForSpecVersion,
} from "../../core/interop/cbom/schema-map";
import { cbomSchemaUrlForSpecVersion } from "../../core/interop/cbom/convert";
import type { CryptographicAsset, DiscoveryRunResult } from "./types";
import {
  emitEvidenceProperties,
  evidenceBackedDependsOn,
  emitRelatedAssetIdProperties,
  orderEvidenceRows,
  sortByBomRef,
} from "./cbom-aggregation";

function ensureAlgorithmComponent(
  algorithmName: string,
  byRef: Map<string, CbomComponent>,
  specVersion: CbomSpecVersion,
): string {
  const ref = algorithmBomRef(algorithmName);
  if (!byRef.has(ref)) {
    const family = mapCbomAlgorithmFamily(algorithmName);
    const curve = mapCbomEllipticCurve(algorithmName);
    byRef.set(ref, {
      type: "cryptographic-asset",
      "bom-ref": ref,
      name: algorithmName,
      cryptoProperties: {
        assetType: "algorithm",
        algorithmProperties: {
          primitive: primitiveForSpecVersion(
            mapCbomPrimitive(algorithmName),
            specVersion,
          ),
          parameterSetIdentifier: algorithmName,
          cryptoFunctions: mapCbomCryptoFunctions(["sign"]),
          ...(specVersion === "1.7" && family
            ? { algorithmFamily: family }
            : {}),
          ...(specVersion === "1.7" && curve ? { ellipticCurve: curve } : {}),
          ...(specVersion === "1.6" && curve ? { curve } : {}),
        },
      },
      properties: [
        { name: "pqcmigrate:algorithm-name", value: algorithmName },
        { name: "pqcmigrate:origin", value: "signature-algorithm-ref" },
      ],
    });
  }
  return ref;
}

function assetToComponent(
  asset: CryptographicAsset,
  algorithmComponents: Map<string, CbomComponent>,
  specVersion: CbomSpecVersion,
): { component: CbomComponent; signatureAlgorithmRef?: string } {
  const bomRef = `pqcmigrate:discovery:${asset.assetId}`;
  const props = [
    // COMPLETION-01: survive Model-B assetId at CBOM interchange (evidenced only).
    { name: "pqcmigrate:assetId", value: asset.assetId },
    { name: "pqcmigrate:observationKind", value: asset.observationKind },
    {
      name: "pqcmigrate:quantumClassification",
      value: asset.quantumClassification,
    },
    {
      name: "pqcmigrate:migrationPriority",
      value: String(asset.migrationPriority),
    },
    {
      name: "pqcmigrate:discoverySources",
      value: asset.discoverySources.join(","),
    },
    {
      name: "pqcmigrate:observationIds",
      value: (asset.observationIds ?? []).join(","),
    },
    {
      name: "pqcmigrate:roles",
      value: asset.roles.join(","),
    },
  ];
  if (asset.detectionCategory) {
    props.push({
      name: "pqcmigrate:detectionCategory",
      value: asset.detectionCategory,
    });
  }
  // Certificate public-key algorithm (never confuse with negotiated KEX)
  const certPk =
    asset.certificatePublicKeyAlgorithm ??
    (asset.assetType === "certificate"
      ? asset.algorithm
      : asset.metadata?.algorithmMeaning === "certificate-public-key"
        ? asset.algorithm
        : undefined);
  if (asset.certificatePublicKeyAlgorithm) {
    props.push({
      name: "pqcmigrate:certificatePublicKeyAlgorithm",
      value: asset.certificatePublicKeyAlgorithm,
    });
  }
  // publicKeyAlgorithm property = certificate subject public key only
  if (certPk) {
    props.push({
      name: "pqcmigrate:publicKeyAlgorithm",
      value: certPk,
    });
  }
  if (asset.negotiatedKeyExchange) {
    props.push({
      name: "pqcmigrate:negotiatedKeyExchange",
      value: asset.negotiatedKeyExchange,
    });
  }
  if (asset.selectedKeyExchangeGroup) {
    props.push({
      name: "pqcmigrate:selectedKeyExchangeGroup",
      value: asset.selectedKeyExchangeGroup,
    });
  }
  if (asset.offeredKeyExchangeGroups?.length) {
    props.push({
      name: "pqcmigrate:offeredKeyExchangeGroups",
      value: asset.offeredKeyExchangeGroups.join(","),
    });
  }
  if (asset.signatureAlgorithm) {
    props.push({
      name: "pqcmigrate:certificateSignatureAlgorithm",
      value: asset.signatureAlgorithm,
    });
  }
  if (asset.negotiatedSignatureScheme) {
    props.push({
      name: "pqcmigrate:negotiatedSignatureScheme",
      value: asset.negotiatedSignatureScheme,
    });
  }
  if (asset.handshakeCompleteness) {
    props.push({
      name: "pqcmigrate:handshakeCompleteness",
      value: asset.handshakeCompleteness,
    });
  }
  if (asset.negotiatedCipher) {
    props.push({
      name: "pqcmigrate:negotiatedCipher",
      value: asset.negotiatedCipher,
    });
  }
  if (asset.algorithm) {
    props.push({
      name: "pqcmigrate:algorithm",
      value: asset.algorithm,
    });
    if (asset.metadata?.algorithmMeaning) {
      props.push({
        name: "pqcmigrate:algorithmMeaning",
        value: asset.metadata.algorithmMeaning,
      });
    }
  }
  if (asset.sourceLocation) {
    props.push({
      name: "pqcmigrate:source-path",
      value: asset.sourceLocation,
    });
  }
  if (asset.conflicts?.length) {
    props.push({
      name: "pqcmigrate:conflicts",
      value: asset.conflicts.join(" | "),
    });
  }

  // CBOM-EX-002: evidence-backed relatedAssetIds as namespaced prop (Wire→DTO).
  props.push(...emitRelatedAssetIdProperties(asset.relatedAssetIds));

  // CBOM-EX-004: emit fingerprint only when inventory has material identity.
  if (asset.fingerprintSha256) {
    props.push({
      name: "pqcmigrate:fingerprintSha256",
      value: asset.fingerprintSha256,
    });
  }

  // CRI-COLLECT-05: emit ALL evidence rows (bridged + unbridged). No first-row
  // break; no Math.max confidence elevation; no silent discard.
  const ordered = orderEvidenceRows(asset);
  props.push(...emitEvidenceProperties(ordered));

  const cryptoProperties: CbomComponent["cryptoProperties"] = {
    assetType:
      asset.assetType === "certificate"
        ? "certificate"
        : asset.assetType === "tls-endpoint"
          ? "protocol"
          : "algorithm",
  };

  // CycloneDX algorithmProperties reflect negotiated KEX when known; otherwise cert/primary.
  const algoPropSource = asset.negotiatedKeyExchange ?? asset.algorithm;
  if (algoPropSource) {
    const familyHint =
      asset.algorithmFamily && asset.algorithmFamily !== "UNKNOWN"
        ? asset.algorithmFamily
        : algoPropSource;
    const cryptoFunctions = mapCbomCryptoFunctions(asset.roles);
    const registryFamily = mapCbomAlgorithmFamily(familyHint);
    const curve = mapCbomEllipticCurve(familyHint);
    cryptoProperties.algorithmProperties = {
      primitive: primitiveForSpecVersion(
        mapCbomPrimitive(familyHint),
        specVersion,
      ),
      parameterSetIdentifier: asset.parameterSet ?? algoPropSource,
      ...(cryptoFunctions ? { cryptoFunctions } : {}),
      ...(specVersion === "1.7" && registryFamily
        ? { algorithmFamily: registryFamily }
        : {}),
      ...(specVersion === "1.7" && curve ? { ellipticCurve: curve } : {}),
      ...(specVersion === "1.6" && curve ? { curve } : {}),
    };
  }

  let signatureAlgorithmRef: string | undefined;
  if (asset.assetType === "certificate") {
    // Signature algorithm is a bom-ref to an algorithm component (ADV-DISC-001 + 008).
    // 1.7 uses relatedCryptographicAssets; 1.6 uses deprecated signatureAlgorithmRef.
    signatureAlgorithmRef =
      asset.signatureAlgorithm && asset.signatureAlgorithm !== "unknown"
        ? ensureAlgorithmComponent(
            asset.signatureAlgorithm,
            algorithmComponents,
            specVersion,
          )
        : undefined;
    cryptoProperties.certificateProperties = {
      subjectName: asset.subject,
      issuerName: asset.issuer,
      notValidBefore: asset.validFrom,
      notValidAfter: asset.validTo,
      // CBOM-EX-031: emit format/serial only when inventory has them (no invent).
      ...(asset.serialNumber ? { serialNumber: asset.serialNumber } : {}),
      ...(signatureAlgorithmRef
        ? specVersion === "1.7"
          ? {
              relatedCryptographicAssets: [
                {
                  type: RELATED_TYPE_SIGNATURE_ALGORITHM,
                  ref: signatureAlgorithmRef,
                },
              ],
            }
          : { signatureAlgorithmRef }
        : {}),
    };
  }
  if (asset.protocol) {
    // CBOM-EX-006: emit cipherSuites only when inventory has negotiatedCipher
    // (never invent suites). Namespaced pqcmigrate:negotiatedCipher retained.
    cryptoProperties.protocolProperties = {
      type: protocolTypeForSpecVersion(
        mapCbomProtocolType(asset.protocol),
        specVersion,
      ),
      version: asset.protocolVersion,
      ...(asset.negotiatedCipher
        ? { cipherSuites: [{ name: asset.negotiatedCipher }] }
        : {}),
    };
  }

  // TRANSFORM-05 WP-DISCOVERY-08: purl/version/licenses only when
  // manifest-evidenced on the inventory asset — never invent from alg names.
  const packageName = asset.metadata?.packageName?.trim();
  const packageVersion = asset.metadata?.packageVersion?.trim();
  const packageLicense = asset.metadata?.packageLicense?.trim();
  const purl = packageName
    ? npmPackageUrl(packageName, packageVersion)
    : undefined;
  const licenses = packageLicense
    ? licenseChoicesFromManifest(packageLicense)
    : undefined;

  return {
    component: {
      type: "cryptographic-asset",
      "bom-ref": bomRef,
      name: asset.negotiatedKeyExchange ?? asset.algorithm ?? asset.assetType,
      description: asset.classificationReasons.join("; ") || undefined,
      ...(packageVersion ? { version: packageVersion } : {}),
      ...(purl ? { purl } : {}),
      ...(licenses ? { licenses } : {}),
      cryptoProperties,
      properties: props,
      externalReferences: asset.endpoint
        ? [
            {
              type: "other",
              url: `tls://${asset.endpoint}`,
              comment: "discovered endpoint",
            },
          ]
        : undefined,
    },
    signatureAlgorithmRef,
  };
}

/** Build pkg:npm purl from evidenced name (+ optional version). Never invent. */
function npmPackageUrl(name: string, version?: string): string {
  let pathPart: string;
  if (name.startsWith("@")) {
    const slash = name.indexOf("/");
    if (slash > 1) {
      const scope = name.slice(0, slash);
      const pkg = name.slice(slash + 1);
      pathPart = `${encodeURIComponent(scope)}/${encodeURIComponent(pkg)}`;
    } else {
      pathPart = encodeURIComponent(name);
    }
  } else {
    pathPart = encodeURIComponent(name);
  }
  return version
    ? `pkg:npm/${pathPart}@${encodeURIComponent(version)}`
    : `pkg:npm/${pathPart}`;
}

/**
 * Map a manifest license string to CycloneDX licenseChoice subset.
 * Simple SPDX tokens → id; compound expressions → expression. Never invent.
 */
function licenseChoicesFromManifest(
  license: string,
): NonNullable<CbomComponent["licenses"]> {
  const trimmed = license.trim();
  if (/(\sOR\s|\sAND\s|\sWITH\s)/i.test(trimmed) || trimmed.includes("(")) {
    return [{ expression: trimmed }];
  }
  return [{ id: trimmed }];
}

function uuidFromSeed(seed: string): string {
  const h = createHash("sha256").update(seed).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

export function discoveryInventoryToCbom(
  inventory: DiscoveryRunResult,
  options?: { specVersion?: CbomSpecVersion },
): CbomDocument {
  const specVersion = options?.specVersion ?? DEFAULT_CBOM_SPEC_VERSION;
  const algorithmComponents = new Map<string, CbomComponent>();
  const built = inventory.assets.map((a) =>
    assetToComponent(a, algorithmComponents, specVersion),
  );
  const assetComponents = built.map((b) => b.component);
  const components = sortByBomRef([
    ...assetComponents,
    ...algorithmComponents.values(),
  ]);
  const knownBomRefs = new Set(components.map((c) => c["bom-ref"]));

  const dependencies: CbomDependency[] = components.map((c) => {
    const builtMatch = built.find((b) => b.component["bom-ref"] === c["bom-ref"]);
    if (!builtMatch) {
      // Algorithm companions: no outbound dependsOn required.
      return { ref: c["bom-ref"] };
    }
    const asset = inventory.assets.find(
      (a) => `pqcmigrate:discovery:${a.assetId}` === c["bom-ref"],
    );
    if (!asset) return { ref: c["bom-ref"] };
    const dependsOn = evidenceBackedDependsOn({
      asset,
      assetBomRef: c["bom-ref"],
      signatureAlgorithmRef: builtMatch.signatureAlgorithmRef,
      knownBomRefs,
    });
    return dependsOn.length > 0
      ? { ref: c["bom-ref"], dependsOn }
      : { ref: c["bom-ref"] };
  });

  const serialNumber = `urn:uuid:${uuidFromSeed(inventory.runId)}`;

  return {
    $schema: cbomSchemaUrlForSpecVersion(specVersion),
    bomFormat: CBOM_BOM_FORMAT,
    specVersion,
    serialNumber,
    version: 1,
    metadata: {
      timestamp: inventory.finishedAt,
      tools: {
        components: [
          {
            type: "application",
            name: "pqc-migrate-discovery-engine",
            version: inventory.packageVersion,
          },
        ],
      },
      component: {
        type: "application",
        name: "pqc-migrate-discovery-inventory",
        version: inventory.schemaVersion,
      },
      properties: [
        { name: "pqcmigrate:runId", value: inventory.runId },
        { name: "pqcmigrate:scopeId", value: inventory.scope.scopeId },
        { name: "pqcmigrate:cbomAggregation", value: "CRI-COLLECT-05" },
        { name: "pqcmigrate:cbom-spec-version", value: specVersion },
        { name: "pqcmigrate:private-keys-included", value: "false" },
      ],
    },
    components,
    dependencies,
  };
}

/**
 * CRI-Discovery inventory → CycloneDX 1.6 CBOM bridge — SoT after
 * CRI-TRANSFORM-01-B42 leaf extract (TX-P4-DISC eleventh reversible leaf).
 *
 * Extracted from `discovery/cbom-bridge.ts` (compatibility re-export retained at
 * old path). ADV-DISC-001: never substitute subject public-key for
 * signatureAlgorithmRef. ADV-DISC-008: emit schema-enum-safe primitives /
 * functions / protocol types. Does not merge Model A/B inventories (ADR 0002).
 *
 * CRI-COLLECT-05: multi-observation evidence-preserving aggregation (closes
 * CL-06 / K2-06 first-bridged-only). Holds unchanged.
 */

import { createHash } from "node:crypto";
import type {
  CbomComponent,
  CbomDependency,
  CbomDocument,
} from "../../core/interop/cbom/types";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION,
} from "../../core/interop/cbom/types";
import {
  algorithmBomRef,
  mapCbomCryptoFunctions,
  mapCbomPrimitive,
  mapCbomProtocolType,
} from "../../core/interop/cbom/schema-map";
import { CBOM_OFFICIAL_SCHEMA_ID } from "../../core/interop/cbom/schema-validate";
import type { CryptographicAsset, DiscoveryRunResult } from "./types";
import {
  emitEvidenceProperties,
  evidenceBackedDependsOn,
  orderEvidenceRows,
  sortByBomRef,
} from "./cbom-aggregation";

function ensureAlgorithmComponent(
  algorithmName: string,
  byRef: Map<string, CbomComponent>,
): string {
  const ref = algorithmBomRef(algorithmName);
  if (!byRef.has(ref)) {
    byRef.set(ref, {
      type: "cryptographic-asset",
      "bom-ref": ref,
      name: algorithmName,
      cryptoProperties: {
        assetType: "algorithm",
        algorithmProperties: {
          primitive: mapCbomPrimitive(algorithmName),
          parameterSetIdentifier: algorithmName,
          cryptoFunctions: mapCbomCryptoFunctions(["sign"]),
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
): { component: CbomComponent; signatureAlgorithmRef?: string } {
  const bomRef = `pqcmigrate:discovery:${asset.assetId}`;
  const props = [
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
    cryptoProperties.algorithmProperties = {
      primitive: mapCbomPrimitive(familyHint),
      parameterSetIdentifier: asset.parameterSet ?? algoPropSource,
      ...(cryptoFunctions ? { cryptoFunctions } : {}),
    };
  }

  let signatureAlgorithmRef: string | undefined;
  if (asset.assetType === "certificate") {
    // signatureAlgorithmRef is a bom-ref to an algorithm component (ADV-DISC-001 + 008)
    signatureAlgorithmRef =
      asset.signatureAlgorithm && asset.signatureAlgorithm !== "unknown"
        ? ensureAlgorithmComponent(asset.signatureAlgorithm, algorithmComponents)
        : undefined;
    cryptoProperties.certificateProperties = {
      subjectName: asset.subject,
      issuerName: asset.issuer,
      notValidBefore: asset.validFrom,
      notValidAfter: asset.validTo,
      ...(signatureAlgorithmRef ? { signatureAlgorithmRef } : {}),
    };
  }
  if (asset.protocol) {
    cryptoProperties.protocolProperties = {
      type: mapCbomProtocolType(asset.protocol),
      version: asset.protocolVersion,
    };
  }

  return {
    component: {
      type: "cryptographic-asset",
      "bom-ref": bomRef,
      name: asset.negotiatedKeyExchange ?? asset.algorithm ?? asset.assetType,
      description: asset.classificationReasons.join("; ") || undefined,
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

function uuidFromSeed(seed: string): string {
  const h = createHash("sha256").update(seed).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

export function discoveryInventoryToCbom(
  inventory: DiscoveryRunResult,
): CbomDocument {
  const algorithmComponents = new Map<string, CbomComponent>();
  const built = inventory.assets.map((a) =>
    assetToComponent(a, algorithmComponents),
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
    $schema: CBOM_OFFICIAL_SCHEMA_ID,
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION,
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
      ],
    },
    components,
    dependencies,
  };
}

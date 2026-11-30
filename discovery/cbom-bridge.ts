/**
 * Map discovery inventory → CycloneDX 1.6 CBOM subset via existing types.
 * ADV-DISC-001: never substitute subject public-key for signatureAlgorithmRef.
 */
import { createHash } from "node:crypto";
import type {
  CbomComponent,
  CbomDocument,
} from "../core/interop/cbom/types";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION,
} from "../core/interop/cbom/types";
import type { CryptographicAsset, DiscoveryRunResult } from "./types";

function assetToComponent(asset: CryptographicAsset): CbomComponent {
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
      name: "pqcmigrate:confidence",
      value: String(
        asset.evidence.reduce((m, e) => Math.max(m, e.confidence), 0),
      ),
    },
    {
      name: "pqcmigrate:observationIds",
      value: (asset.observationIds ?? []).join(","),
    },
  ];
  if (asset.detectionCategory) {
    props.push({
      name: "pqcmigrate:detectionCategory",
      value: asset.detectionCategory,
    });
  }
  if (asset.algorithm) {
    props.push({
      name: "pqcmigrate:publicKeyAlgorithm",
      value: asset.algorithm,
    });
  }
  if (asset.signatureAlgorithm) {
    props.push({
      name: "pqcmigrate:certificateSignatureAlgorithm",
      value: asset.signatureAlgorithm,
    });
  }
  if (asset.negotiatedCipher) {
    props.push({
      name: "pqcmigrate:negotiatedCipher",
      value: asset.negotiatedCipher,
    });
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

  const cryptoProperties: CbomComponent["cryptoProperties"] = {
    assetType:
      asset.assetType === "certificate"
        ? "certificate"
        : asset.assetType === "tls-endpoint"
          ? "protocol"
          : "algorithm",
  };

  if (asset.algorithm) {
    cryptoProperties.algorithmProperties = {
      primitive: asset.algorithmFamily?.toLowerCase(),
      parameterSetIdentifier: asset.parameterSet ?? asset.algorithm,
      cryptoFunctions: asset.roles,
    };
  }
  if (asset.assetType === "certificate") {
    // signatureAlgorithmRef only when signature algorithm was independently observed
    cryptoProperties.certificateProperties = {
      subjectName: asset.subject,
      issuerName: asset.issuer,
      notValidBefore: asset.validFrom,
      notValidAfter: asset.validTo,
      ...(asset.signatureAlgorithm && asset.signatureAlgorithm !== "unknown"
        ? { signatureAlgorithmRef: asset.signatureAlgorithm }
        : {}),
    };
  }
  if (asset.protocol) {
    cryptoProperties.protocolProperties = {
      type: asset.protocol,
      version: asset.protocolVersion,
    };
  }

  return {
    type: "cryptographic-asset",
    "bom-ref": bomRef,
    name: asset.algorithm ?? asset.assetType,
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
  };
}

function uuidFromSeed(seed: string): string {
  const h = createHash("sha256").update(seed).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

export function discoveryInventoryToCbom(
  inventory: DiscoveryRunResult,
): CbomDocument {
  const components = inventory.assets.map((a) => assetToComponent(a));
  const serialNumber = `urn:uuid:${uuidFromSeed(inventory.runId)}`;

  return {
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
      ],
    },
    components,
    dependencies: components.map((c) => ({ ref: c["bom-ref"] })),
  };
}

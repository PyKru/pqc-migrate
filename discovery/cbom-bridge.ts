/**
 * Map discovery inventory → CycloneDX 1.6 CBOM subset via existing types.
 */
import { randomUUID } from "node:crypto";
import type {
  CbomComponent,
  CbomDocument,
} from "../core/interop/cbom/types";
import {
  CBOM_BOM_FORMAT,
  CBOM_SPEC_VERSION,
} from "../core/interop/cbom/types";
import type { CryptographicAsset, DiscoveryRunResult } from "./types";

function assetToComponent(asset: CryptographicAsset, index: number): CbomComponent {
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
  ];
  if (asset.sourceLocation) {
    props.push({
      name: "pqcmigrate:source-path",
      value: asset.sourceLocation,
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
    cryptoProperties.certificateProperties = {
      subjectName: asset.subject,
      issuerName: asset.issuer,
      notValidBefore: asset.validFrom,
      notValidAfter: asset.validTo,
      signatureAlgorithmRef: asset.algorithm,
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
      ? [{ type: "other", url: `tls://${asset.endpoint}`, comment: "discovered endpoint" }]
      : undefined,
  };
}

export function discoveryInventoryToCbom(
  inventory: DiscoveryRunResult,
): CbomDocument {
  const components = inventory.assets.map((a, i) => assetToComponent(a, i));
  return {
    bomFormat: CBOM_BOM_FORMAT,
    specVersion: CBOM_SPEC_VERSION,
    serialNumber: `urn:uuid:${randomUUID()}`,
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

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

function familyOfSafe(
  family: CryptographicAsset["algorithmFamily"],
  fallbackAlg: string,
): string | undefined {
  if (family && family !== "UNKNOWN") return family.toLowerCase();
  const a = fallbackAlg.toUpperCase();
  if (a.includes("ML-KEM") || a.includes("KYBER")) return "ml-kem";
  if (a.includes("ML-DSA")) return "ml-dsa";
  if (a.includes("RSA")) return "rsa";
  if (a.includes("X25519") || a.includes("ECDSA") || a.includes("ECDH")) return "ecc";
  return undefined;
}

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
    cryptoProperties.algorithmProperties = {
      primitive: familyOfSafe(asset.algorithmFamily, algoPropSource),
      parameterSetIdentifier: asset.parameterSet ?? algoPropSource,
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

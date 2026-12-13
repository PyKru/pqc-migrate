import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { DiscoveredDependency, DiscoveryReport } from "../../../migration/discovery/types";
import type { CertificateInventoryReport } from "../../../infrastructure/certificates/inventory";
import type { TlsAssessmentReport } from "../../../infrastructure/tls/assess";
import type { SshFinding } from "../../../infrastructure/ssh/assess";
import {
  CBOM_BOM_FORMAT,
  DEFAULT_CBOM_SPEC_VERSION,
  type CbomComponent,
  type CbomDependency,
  type CbomDocument,
  type CbomExportResult,
  type CbomProperty,
  type CbomSpecVersion,
  type CbomUnmappedField,
} from "./types";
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
} from "./schema-map";
import { cbomSchemaUrlForSpecVersion, convertCbomSpecVersion } from "./convert";
import { validateCbomDocument } from "./validate";

function packageVersion(): string {
  try {
    const pkg = JSON.parse(
      readFileSync(path.resolve(__dirname, "../../../package.json"), "utf8"),
    ) as { version?: string };
    return pkg.version ?? "0.1.0";
  } catch {
    return "0.1.0";
  }
}

function prop(name: string, value: string | undefined | null): CbomProperty | null {
  if (value === undefined || value === null || value === "") return null;
  return { name, value: String(value) };
}

function props(...items: Array<CbomProperty | null>): CbomProperty[] {
  return items.filter((x): x is CbomProperty => Boolean(x));
}

function primitiveForAlgorithm(algorithm: string): string | undefined {
  return mapCbomPrimitive(algorithm);
}

function algorithmPropsFor(
  algorithmName: string,
  options: {
    parameterSet?: string;
    cryptoFunctions?: string[];
    executionEnvironment?: string;
    specVersion: CbomSpecVersion;
  },
): NonNullable<CbomComponent["cryptoProperties"]>["algorithmProperties"] {
  const family = mapCbomAlgorithmFamily(algorithmName);
  const curve = mapCbomEllipticCurve(algorithmName);
  const primitive = primitiveForSpecVersion(
    primitiveForAlgorithm(algorithmName),
    options.specVersion,
  );
  const base = {
    primitive,
    parameterSetIdentifier: options.parameterSet,
    executionEnvironment: options.executionEnvironment ?? "other",
    ...(options.cryptoFunctions
      ? { cryptoFunctions: mapCbomCryptoFunctions(options.cryptoFunctions) }
      : {}),
  };
  if (options.specVersion === "1.7") {
    return {
      ...base,
      ...(family ? { algorithmFamily: family } : {}),
      ...(curve ? { ellipticCurve: curve } : {}),
    };
  }
  return {
    ...base,
    ...(curve ? { curve } : {}),
  };
}

/** Ensure a cryptographic-asset algorithm component exists for signature refs. */
function ensureAlgorithmComponent(
  algorithmName: string,
  byRef: Map<string, CbomComponent>,
  specVersion: CbomSpecVersion,
): string {
  const ref = algorithmBomRef(algorithmName);
  if (!byRef.has(ref)) {
    byRef.set(ref, {
      type: "cryptographic-asset",
      "bom-ref": ref,
      name: algorithmName,
      cryptoProperties: {
        assetType: "algorithm",
        algorithmProperties: algorithmPropsFor(algorithmName, {
          parameterSet: algorithmName,
          cryptoFunctions: ["sign"],
          specVersion,
        }),
      },
      properties: props(
        prop("pqcmigrate:algorithm-name", algorithmName),
        prop("pqcmigrate:origin", "signature-algorithm-ref"),
      ),
    });
  }
  return ref;
}

function mapDiscoveryComponent(
  dep: DiscoveredDependency,
  specVersion: CbomSpecVersion,
): {
  component: CbomComponent;
  unmapped: CbomUnmappedField[];
} {
  const unmapped: CbomUnmappedField[] = [];
  // migrationPriority / dataSensitivity lack direct CycloneDX crypto fields
  unmapped.push({
    source: dep.id,
    field: "migrationPriority",
    reason: "No standard CycloneDX cryptoProperties field; retained only in local inventory",
  });
  unmapped.push({
    source: dep.id,
    field: "dataSensitivity",
    reason: "Organizational classification — not a CycloneDX cryptoProperties field",
  });

  const bomRef = `pqcmigrate:dep:${dep.id}`;
  const parameterSet =
    dep.parameterSet ??
    (dep.keySize !== undefined ? String(dep.keySize) : undefined);

  const cryptoFunctions = mapCbomCryptoFunctions(
    dep.purpose ? [dep.purpose] : undefined,
  );
  const component: CbomComponent = {
    type: "cryptographic-asset",
    "bom-ref": bomRef,
    name: dep.algorithm,
    description: `${dep.assetType} / ${dep.purpose}`,
    cryptoProperties: {
      assetType: "algorithm",
      algorithmProperties: {
        ...algorithmPropsFor(dep.algorithm, {
          parameterSet,
          specVersion,
        }),
        ...(cryptoFunctions ? { cryptoFunctions } : {}),
      },
    },
    properties: props(
      prop("pqcmigrate:confidence", dep.confidence),
      prop("pqcmigrate:assessment-status", dep.assessmentStatus),
      prop("pqcmigrate:evidence-reference", dep.evidenceReference),
      prop("pqcmigrate:source-path", dep.sourcePath),
      prop("pqcmigrate:asset-type", dep.assetType),
      prop("pqcmigrate:purpose", dep.purpose),
      prop("pqcmigrate:key-format", dep.keyFormat),
      prop(
        "pqcmigrate:public-exponent",
        dep.publicExponent !== undefined ? String(dep.publicExponent) : undefined,
      ),
      prop("pqcmigrate:origin", "local-discovery"),
    ),
    externalReferences: [
      {
        type: "other",
        url: `file://${dep.sourcePath}`,
        comment: "Local filesystem evidence path (not a network URL)",
      },
    ],
  };
  return { component, unmapped };
}

function mapCertificateComponent(
  cert: CertificateInventoryReport["certificates"][number],
  algorithmComponents: Map<string, CbomComponent>,
  specVersion: CbomSpecVersion,
): CbomComponent {
  const signatureRef =
    cert.signatureAlgorithm && cert.signatureAlgorithm !== "unknown"
      ? ensureAlgorithmComponent(
          cert.signatureAlgorithm,
          algorithmComponents,
          specVersion,
        )
      : undefined;

  // CBOM-EX-044: emit certificateFileExtension only when source path evidences it.
  const fileExtMatch = /\.([A-Za-z0-9]+)$/.exec(cert.sourcePath ?? "");
  const certificateFileExtension = fileExtMatch
    ? fileExtMatch[1]!.toLowerCase()
    : undefined;

  const certificateProperties =
    specVersion === "1.7"
      ? {
          subjectName: cert.subject,
          issuerName: cert.issuer,
          notValidBefore: cert.validFrom,
          notValidAfter: cert.validTo,
          certificateFormat: "X.509",
          ...(certificateFileExtension
            ? { certificateFileExtension }
            : {}),
          ...(signatureRef
            ? {
                relatedCryptographicAssets: [
                  { type: RELATED_TYPE_SIGNATURE_ALGORITHM, ref: signatureRef },
                ],
              }
            : {}),
        }
      : {
          subjectName: cert.subject,
          issuerName: cert.issuer,
          notValidBefore: cert.validFrom,
          notValidAfter: cert.validTo,
          // 1.6 uses deprecated certificateExtension.
          ...(certificateFileExtension
            ? { certificateExtension: certificateFileExtension }
            : {}),
          ...(signatureRef ? { signatureAlgorithmRef: signatureRef } : {}),
        };

  return {
    type: "cryptographic-asset",
    "bom-ref": `pqcmigrate:cert:${cert.id}`,
    name: cert.publicKeyAlgorithm,
    description: `X.509 certificate ${cert.subject}`,
    cryptoProperties: {
      assetType: "certificate",
      certificateProperties,
      algorithmProperties: algorithmPropsFor(cert.publicKeyAlgorithm, {
        parameterSet:
          cert.keySize !== undefined ? String(cert.keySize) : undefined,
        specVersion,
      }),
    },
    properties: props(
      prop("pqcmigrate:confidence", cert.confidence),
      prop("pqcmigrate:evidence-reference", cert.evidenceReference),
      prop("pqcmigrate:source-path", cert.sourcePath),
      prop("pqcmigrate:fingerprint-sha256", cert.fingerprintSha256),
      prop("pqcmigrate:serial-number", cert.serialNumber),
      prop("pqcmigrate:certificateSignatureAlgorithm", cert.signatureAlgorithm),
      prop("pqcmigrate:origin", "local-discovery"),
    ),
    externalReferences: [
      {
        type: "other",
        url: `file://${cert.sourcePath}`,
        comment: "Certificate file path",
      },
    ],
  };
}

function mapTlsComponent(
  finding: TlsAssessmentReport["findings"][number],
  index: number,
  specVersion: CbomSpecVersion,
): CbomComponent {
  const id = createHash("sha256")
    .update(`${finding.sourcePath}:${finding.system}:${index}`)
    .digest("hex")
    .slice(0, 16);
  return {
    type: "cryptographic-asset",
    "bom-ref": `pqcmigrate:tls:${id}`,
    name: `TLS:${finding.system}`,
    description: finding.migrationAdvice,
    cryptoProperties: {
      assetType: "protocol",
      protocolProperties: {
        type: protocolTypeForSpecVersion(mapCbomProtocolType("tls"), specVersion),
        version: finding.protocols.join(",") || "unknown",
      },
    },
    properties: props(
      prop("pqcmigrate:confidence", "inferred"),
      prop("pqcmigrate:assessment-status", "assessed"),
      prop("pqcmigrate:evidence-reference", finding.sourcePath),
      prop("pqcmigrate:source-path", finding.sourcePath),
      prop("pqcmigrate:hybrid-kex-likely", finding.hybridKexLikely),
      prop(
        "pqcmigrate:classical-only-termination",
        String(finding.classicalOnlyTermination),
      ),
      prop("pqcmigrate:origin", "local-discovery"),
      ...finding.notes.slice(0, 5).map((n, i) => prop(`pqcmigrate:note-${i}`, n)),
    ),
  };
}

function mapSshComponent(
  finding: SshFinding,
  index: number,
  specVersion: CbomSpecVersion,
): CbomComponent {
  const id = createHash("sha256")
    .update(`${finding.sourcePath}:${index}`)
    .digest("hex")
    .slice(0, 16);
  return {
    type: "cryptographic-asset",
    "bom-ref": `pqcmigrate:ssh:${id}`,
    name: "SSH",
    description: "SSH configuration assessment",
    cryptoProperties: {
      assetType: "protocol",
      protocolProperties: {
        type: protocolTypeForSpecVersion(mapCbomProtocolType("ssh"), specVersion),
        version: "unknown",
      },
    },
    properties: props(
      prop("pqcmigrate:confidence", finding.confidence),
      prop("pqcmigrate:evidence-reference", finding.evidenceReference),
      prop("pqcmigrate:source-path", finding.sourcePath),
      prop(
        "pqcmigrate:host-key-algorithms",
        finding.hostKeyAlgorithms.join(","),
      ),
      prop(
        "pqcmigrate:kex-hints",
        finding.keyExchangeHints.join(","),
      ),
      prop(
        "pqcmigrate:pq-or-hybrid-hints",
        finding.pqOrHybridHints.join(",") || "none",
      ),
      prop("pqcmigrate:origin", "local-discovery"),
    ),
  };
}

export interface CbomExportInput {
  discovery?: DiscoveryReport;
  certificates?: CertificateInventoryReport;
  tls?: TlsAssessmentReport;
  ssh?: { findings: SshFinding[] };
  rootName?: string;
  gitCommit?: string;
  /** Wire format; default CycloneDX 1.7 (schema pin 1.7.2). */
  specVersion?: CbomSpecVersion;
}

/**
 * Export PQC Migrate inventory surfaces to CycloneDX CBOM JSON.
 * Default specVersion is 1.7; pass `1.6` for backward-compatible wire output.
 * Never embeds private keys or credentials.
 */
export function exportCbom(input: CbomExportInput): CbomExportResult {
  const specVersion = input.specVersion ?? DEFAULT_CBOM_SPEC_VERSION;
  const components: CbomComponent[] = [];
  const algorithmComponents = new Map<string, CbomComponent>();
  const dependencies: CbomDependency[] = [];
  const unmapped: CbomUnmappedField[] = [];
  const version = packageVersion();

  for (const dep of input.discovery?.dependencies ?? []) {
    const mapped = mapDiscoveryComponent(dep, specVersion);
    components.push(mapped.component);
    unmapped.push(...mapped.unmapped);
    if (dep.dependencies.length > 0) {
      dependencies.push({
        ref: mapped.component["bom-ref"],
        dependsOn: dep.dependencies.map((d) => `pqcmigrate:dep:${d}`),
      });
    }
  }

  for (const cert of input.certificates?.certificates ?? []) {
    components.push(
      mapCertificateComponent(cert, algorithmComponents, specVersion),
    );
  }

  (input.tls?.findings ?? []).forEach((f, i) => {
    components.push(mapTlsComponent(f, i, specVersion));
  });

  (input.ssh?.findings ?? []).forEach((f, i) => {
    components.push(mapSshComponent(f, i, specVersion));
  });

  // Companion algorithm components for certificate signature targets
  for (const alg of algorithmComponents.values()) {
    components.push(alg);
  }

  const document: CbomDocument = {
    $schema: cbomSchemaUrlForSpecVersion(specVersion),
    bomFormat: CBOM_BOM_FORMAT,
    specVersion,
    serialNumber: `urn:uuid:${randomUUID()}`,
    version: 1,
    metadata: {
      timestamp: new Date().toISOString(),
      tools: {
        components: [
          {
            type: "application",
            name: "pqc-migrate",
            version,
          },
        ],
      },
      component: {
        type: "application",
        name: input.rootName ?? "crypto-estate",
        version: "inventory",
      },
      properties: props(
        prop("pqcmigrate:package-version", version),
        prop("pqcmigrate:git-commit", input.gitCommit),
        prop(
          "pqcmigrate:export-kind",
          "cryptographic-inventory-cbom",
        ),
        prop("pqcmigrate:cbom-spec-version", specVersion),
        prop(
          "pqcmigrate:private-keys-included",
          "false",
        ),
      ),
    },
    components,
    dependencies,
  };

  const validation = validateCbomDocument(document);
  if (!validation.ok) {
    throw new Error(
      `Internal CBOM export failed validation: ${validation.issues
        .map((i) => i.message)
        .join("; ")}`,
    );
  }

  return {
    document,
    unmapped,
    componentCount: components.length,
  };
}

/**
 * Re-emit an existing CBOM at a target specVersion with explicit loss reporting.
 */
export function exportCbomAtSpecVersion(
  document: CbomDocument,
  specVersion: CbomSpecVersion,
) {
  return convertCbomSpecVersion(document, specVersion);
}

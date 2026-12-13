/**
 * CBOM-EX-004 / CBOM-EX-006 / CBOM-EX-015 / CBOM-EX-018 / CBOM-EX-020 —
 * Inventory → wire → DTO field-fidelity scorer.
 *
 * Scores explicit Wire→DTO enrichments against Model B inventory without
 * reconstructing Model B or inventing missing fields.
 * Lives in discovery capability (not core/interop) to avoid layer inversion.
 *
 * EX-006: closes L-DEPENDS-ON-SCORE-SUBSET (discovery dependsOn bijection),
 * scores signature-algorithm companion dependsOn, and cipherSuites fidelity.
 * EX-015: scores algorithmFamily / ellipticCurve / parameterSet Wire→DTO
 * (no invent when wire algorithmProperties omit them).
 * EX-018: scores quantumClassification / migrationPriority / roles from
 * namespaced wire props (no invent when omitted).
 * EX-020: scores executionEnvironment / implementationPlatform /
 * cryptoFunctions / classicalSecurityLevel / nistQuantumSecurityLevel
 * Wire→DTO from algorithmProperties (no invent when omitted).
 * EX-025: scores sourcePath (pqcmigrate:source-path) and keySize (numeric
 * parameterSetIdentifier only) Wire→DTO (no invent when omitted / non-numeric).
 * EX-029: scores detectionCategory / negotiatedKeyExchange /
 * selectedKeyExchangeGroup from namespaced wire props (no invent when omitted).
 * EX-031: scores certificate subjectName / issuerName / notValidBefore /
 * notValidAfter / certificateFormat / certificateSerialNumber from
 * certificateProperties (no invent when omitted).
 * EX-032: scores offeredKeyExchangeGroups / negotiatedSignatureScheme /
 * handshakeCompleteness / certificatePublicKeyAlgorithm / discoverySources
 * from namespaced wire props (no invent when omitted).
 * EX-035: scores algorithmMeaning / conflicts / certificateSignatureAlgorithm /
 * negotiatedCipher from namespaced wire props (no invent when omitted).
 * EX-039: scores component.description Wire→DTO (no invent when omitted);
 * field-fidelity cycle id remains CBOM-EX-035 (diagnose floor; no bump).
 * EX-043: scores evidenceReference Wire→DTO from externalReferences[0].url
 * (or pqcmigrate:evidence-reference); when both omitted, DTO must equal
 * bom-ref fallback only — never invent a tls:// URL. Cycle stays CBOM-EX-035.
 * EX-044: scores certificateFileExtension Wire→DTO (prefer wire
 * certificateFileExtension; else deprecated certificateExtension); no invent
 * EX-049: scores externalReferences[0] hashes/properties Wire→DTO (no invent)
 * EX-050: scores component group/purl/licenses Wire→DTO (no invent when omitted)
 * when both omitted. Cycle stays CBOM-EX-035.
 */
import { ingestCbom } from "../../core/interop/cbom/ingest";
import { algorithmBomRef } from "../../core/interop/cbom/schema-map";
import type {
  CbomComponent,
  CbomDocument,
  CbomIngestedAsset,
  CbomSpecVersion,
} from "../../core/interop/cbom/types";
import { discoveryInventoryToCbom } from "./cbom-bridge";
import type { CryptographicAsset, DiscoveryRunResult } from "./types";

export const CBOM_FIELD_FIDELITY_CYCLE_ID = "CBOM-EX-035" as const;

export type CbomFieldFidelityAxis =
  | "discoveryAssetId"
  | "observationKind"
  | "observationIds"
  | "fingerprintSha256"
  | "relatedDiscoveryAssetIds"
  | "dependsOnBomRefs"
  | "signatureAlgorithmDependsOn"
  | "cipherSuiteNames"
  | "algorithmFamily"
  | "ellipticCurve"
  | "parameterSet"
  | "quantumClassification"
  | "migrationPriority"
  | "roles"
  | "executionEnvironment"
  | "implementationPlatform"
  | "cryptoFunctions"
  | "classicalSecurityLevel"
  | "nistQuantumSecurityLevel"
  | "sourcePath"
  | "keySize"
  | "detectionCategory"
  | "negotiatedKeyExchange"
  | "selectedKeyExchangeGroup"
  | "subjectName"
  | "issuerName"
  | "notValidBefore"
  | "notValidAfter"
  | "certificateFormat"
  | "certificateFileExtension"
  | "certificateSerialNumber"
  | "offeredKeyExchangeGroups"
  | "negotiatedSignatureScheme"
  | "handshakeCompleteness"
  | "certificatePublicKeyAlgorithm"
  | "discoverySources"
  | "algorithmMeaning"
  | "conflicts"
  | "certificateSignatureAlgorithm"
  | "negotiatedCipher"
  | "description"
  | "group"
  | "purl"
  | "licenses"
  | "externalReferenceHashes"
  | "externalReferenceProperties"
  | "evidenceReference"
  | "evidenceSlotCount"
  | "evidenceSlotObservationIds"
  | "confidencePolicy"
  | "privateKeysNever";

function parseNumericKeySize(parameterSet?: string): number | undefined {
  if (!parameterSet) return undefined;
  const n = Number(parameterSet);
  return Number.isFinite(n) ? n : undefined;
}

export interface CbomFieldFidelityFinding {
  axis: CbomFieldFidelityAxis;
  assetId: string;
  ok: boolean;
  detail: string;
}

export interface CbomFieldFidelityReport {
  cycleId: typeof CBOM_FIELD_FIDELITY_CYCLE_ID;
  ok: boolean;
  scoredAssets: number;
  findings: CbomFieldFidelityFinding[];
}

function sortedEq(a: string[] | undefined, b: string[] | undefined): boolean {
  const aa = [...(a ?? [])].sort();
  const bb = [...(b ?? [])].sort();
  return JSON.stringify(aa) === JSON.stringify(bb);
}

function expectedDiscoveryDependsOn(
  asset: CryptographicAsset,
  knownAssetIds: Set<string>,
): string[] {
  const deps: string[] = [];
  for (const id of asset.relatedAssetIds ?? []) {
    if (knownAssetIds.has(id) && id !== asset.assetId) {
      deps.push(`pqcmigrate:discovery:${id}`);
    }
  }
  return [...new Set(deps)].sort();
}

function expectedSignatureAlgorithmRef(
  asset: CryptographicAsset,
): string | undefined {
  if (asset.assetType !== "certificate") return undefined;
  if (!asset.signatureAlgorithm || asset.signatureAlgorithm === "unknown") {
    return undefined;
  }
  return algorithmBomRef(asset.signatureAlgorithm);
}

function scoreAsset(
  asset: CryptographicAsset,
  dto: CbomIngestedAsset | undefined,
  knownAssetIds: Set<string>,
  exportJson: string,
  wireComponent: CbomComponent | undefined,
): CbomFieldFidelityFinding[] {
  const findings: CbomFieldFidelityFinding[] = [];
  const id = asset.assetId;

  if (!dto) {
    findings.push({
      axis: "discoveryAssetId",
      assetId: id,
      ok: false,
      detail: "missing ingested DTO for inventory asset",
    });
    return findings;
  }

  findings.push({
    axis: "discoveryAssetId",
    assetId: id,
    ok: dto.discoveryAssetId === asset.assetId,
    detail: `dto=${dto.discoveryAssetId ?? "∅"} inventory=${asset.assetId}`,
  });

  findings.push({
    axis: "observationKind",
    assetId: id,
    ok: dto.observationKind === asset.observationKind,
    detail: `dto=${dto.observationKind ?? "∅"} inventory=${asset.observationKind}`,
  });

  findings.push({
    axis: "observationIds",
    assetId: id,
    ok: sortedEq(dto.observationIds, asset.observationIds),
    detail: `dto=${(dto.observationIds ?? []).join(",") || "∅"} inventory=${(asset.observationIds ?? []).join(",") || "∅"}`,
  });

  if (asset.fingerprintSha256) {
    findings.push({
      axis: "fingerprintSha256",
      assetId: id,
      ok: dto.fingerprintSha256 === asset.fingerprintSha256,
      detail: `dto=${dto.fingerprintSha256 ?? "∅"}`,
    });
  } else {
    findings.push({
      axis: "fingerprintSha256",
      assetId: id,
      ok: dto.fingerprintSha256 === undefined,
      detail: "inventory has no fingerprint — DTO must not invent",
    });
  }

  const expectedRelated = [...new Set(asset.relatedAssetIds ?? [])]
    .filter(Boolean)
    .sort();
  findings.push({
    axis: "relatedDiscoveryAssetIds",
    assetId: id,
    ok:
      expectedRelated.length === 0
        ? dto.relatedDiscoveryAssetIds === undefined ||
          dto.relatedDiscoveryAssetIds.length === 0
        : sortedEq(dto.relatedDiscoveryAssetIds, expectedRelated),
    detail: `dto=${(dto.relatedDiscoveryAssetIds ?? []).join(",") || "∅"}`,
  });

  // CBOM-EX-006: discovery dependsOn bijection (closes L-DEPENDS-ON-SCORE-SUBSET).
  const expectedDeps = expectedDiscoveryDependsOn(asset, knownAssetIds);
  const actualDiscoveryDeps = [...(dto.dependsOnBomRefs ?? [])]
    .filter((r) => r.startsWith("pqcmigrate:discovery:"))
    .sort();
  findings.push({
    axis: "dependsOnBomRefs",
    assetId: id,
    ok: sortedEq(expectedDeps, actualDiscoveryDeps),
    detail: `expected ${expectedDeps.join(",") || "∅"}; actual ${actualDiscoveryDeps.join(",") || "∅"}`,
  });

  const expectedSig = expectedSignatureAlgorithmRef(asset);
  const actualAlgDeps = [...(dto.dependsOnBomRefs ?? [])]
    .filter((r) => r.startsWith("pqcmigrate:alg:"))
    .sort();
  if (expectedSig) {
    findings.push({
      axis: "signatureAlgorithmDependsOn",
      assetId: id,
      ok: actualAlgDeps.includes(expectedSig),
      detail: `expected ${expectedSig}; actual ${actualAlgDeps.join(",") || "∅"}`,
    });
  } else {
    findings.push({
      axis: "signatureAlgorithmDependsOn",
      assetId: id,
      ok: actualAlgDeps.length === 0,
      detail: "no signature algorithm companion expected",
    });
  }

  // CBOM-EX-006: cipherSuites only when protocol + negotiatedCipher present.
  if (asset.protocol && asset.negotiatedCipher) {
    findings.push({
      axis: "cipherSuiteNames",
      assetId: id,
      ok: sortedEq(dto.cipherSuiteNames, [asset.negotiatedCipher]),
      detail: `dto=${(dto.cipherSuiteNames ?? []).join(",") || "∅"}`,
    });
  } else {
    findings.push({
      axis: "cipherSuiteNames",
      assetId: id,
      ok: dto.cipherSuiteNames === undefined || dto.cipherSuiteNames.length === 0,
      detail: "inventory lacks protocol+negotiatedCipher — DTO must not invent suites",
    });
  }

  // CBOM-EX-015: Wire→DTO algorithmProperties enrichments (no invent).
  const wireAp = wireComponent?.cryptoProperties?.algorithmProperties;
  const wireFamily = wireAp?.algorithmFamily;
  findings.push({
    axis: "algorithmFamily",
    assetId: id,
    ok:
      wireFamily === undefined
        ? dto.algorithmFamily === undefined
        : dto.algorithmFamily === wireFamily,
    detail:
      wireFamily === undefined
        ? "wire omits algorithmFamily — DTO must not invent"
        : `dto=${dto.algorithmFamily ?? "∅"} wire=${wireFamily}`,
  });

  const wireCurve = wireAp?.ellipticCurve ?? wireAp?.curve;
  findings.push({
    axis: "ellipticCurve",
    assetId: id,
    ok:
      wireCurve === undefined
        ? dto.ellipticCurve === undefined
        : dto.ellipticCurve === wireCurve,
    detail:
      wireCurve === undefined
        ? "wire omits ellipticCurve/curve — DTO must not invent"
        : `dto=${dto.ellipticCurve ?? "∅"} wire=${wireCurve}`,
  });

  const wireParameterSet = wireAp?.parameterSetIdentifier;
  findings.push({
    axis: "parameterSet",
    assetId: id,
    ok:
      wireParameterSet === undefined
        ? dto.parameterSet === undefined
        : dto.parameterSet === wireParameterSet,
    detail:
      wireParameterSet === undefined
        ? "wire omits parameterSetIdentifier — DTO must not invent"
        : `dto=${dto.parameterSet ?? "∅"} wire=${wireParameterSet}`,
  });

  // CBOM-EX-018: namespaced posture props Wire→DTO (no invent).
  const wireProps = new Map(
    (wireComponent?.properties ?? []).map((p) => [p.name, p.value]),
  );
  const wireQuantum = wireProps.get("pqcmigrate:quantumClassification");
  findings.push({
    axis: "quantumClassification",
    assetId: id,
    ok:
      wireQuantum === undefined
        ? dto.quantumClassification === undefined
        : dto.quantumClassification === wireQuantum,
    detail:
      wireQuantum === undefined
        ? "wire omits quantumClassification — DTO must not invent"
        : `dto=${dto.quantumClassification ?? "∅"} wire=${wireQuantum}`,
  });

  const wirePriorityRaw = wireProps.get("pqcmigrate:migrationPriority");
  const wirePriority =
    wirePriorityRaw !== undefined && wirePriorityRaw !== ""
      ? Number(wirePriorityRaw)
      : undefined;
  const wirePriorityOk =
    wirePriority !== undefined && Number.isFinite(wirePriority)
      ? wirePriority
      : undefined;
  findings.push({
    axis: "migrationPriority",
    assetId: id,
    ok:
      wirePriorityOk === undefined
        ? dto.migrationPriority === undefined
        : dto.migrationPriority === wirePriorityOk,
    detail:
      wirePriorityOk === undefined
        ? "wire omits migrationPriority — DTO must not invent"
        : `dto=${dto.migrationPriority ?? "∅"} wire=${wirePriorityOk}`,
  });

  const wireRolesRaw = wireProps.get("pqcmigrate:roles");
  const wireRoles = wireRolesRaw
    ? wireRolesRaw
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .sort()
    : undefined;
  findings.push({
    axis: "roles",
    assetId: id,
    ok:
      wireRoles === undefined
        ? dto.roles === undefined || dto.roles.length === 0
        : sortedEq(dto.roles, wireRoles),
    detail:
      wireRoles === undefined
        ? "wire omits roles — DTO must not invent"
        : `dto=${(dto.roles ?? []).join(",") || "∅"} wire=${wireRoles.join(",")}`,
  });

  // CBOM-EX-020: Wire→DTO algorithmProperties env/platform/security/functions.
  const wireExecEnv = wireAp?.executionEnvironment;
  findings.push({
    axis: "executionEnvironment",
    assetId: id,
    ok:
      wireExecEnv === undefined
        ? dto.executionEnvironment === undefined
        : dto.executionEnvironment === wireExecEnv,
    detail:
      wireExecEnv === undefined
        ? "wire omits executionEnvironment — DTO must not invent"
        : `dto=${dto.executionEnvironment ?? "∅"} wire=${wireExecEnv}`,
  });

  const wirePlatform = wireAp?.implementationPlatform;
  findings.push({
    axis: "implementationPlatform",
    assetId: id,
    ok:
      wirePlatform === undefined
        ? dto.implementationPlatform === undefined
        : dto.implementationPlatform === wirePlatform,
    detail:
      wirePlatform === undefined
        ? "wire omits implementationPlatform — DTO must not invent"
        : `dto=${dto.implementationPlatform ?? "∅"} wire=${wirePlatform}`,
  });

  const wireCryptoFns = wireAp?.cryptoFunctions;
  findings.push({
    axis: "cryptoFunctions",
    assetId: id,
    ok:
      wireCryptoFns === undefined || wireCryptoFns.length === 0
        ? dto.cryptoFunctions === undefined || dto.cryptoFunctions.length === 0
        : sortedEq(dto.cryptoFunctions, wireCryptoFns),
    detail:
      wireCryptoFns === undefined || wireCryptoFns.length === 0
        ? "wire omits cryptoFunctions — DTO must not invent"
        : `dto=${(dto.cryptoFunctions ?? []).join(",") || "∅"} wire=${wireCryptoFns.join(",")}`,
  });

  const wireClassical = wireAp?.classicalSecurityLevel;
  findings.push({
    axis: "classicalSecurityLevel",
    assetId: id,
    ok:
      wireClassical === undefined
        ? dto.classicalSecurityLevel === undefined
        : dto.classicalSecurityLevel === wireClassical,
    detail:
      wireClassical === undefined
        ? "wire omits classicalSecurityLevel — DTO must not invent"
        : `dto=${dto.classicalSecurityLevel ?? "∅"} wire=${wireClassical}`,
  });

  const wireNist = wireAp?.nistQuantumSecurityLevel;
  findings.push({
    axis: "nistQuantumSecurityLevel",
    assetId: id,
    ok:
      wireNist === undefined
        ? dto.nistQuantumSecurityLevel === undefined
        : dto.nistQuantumSecurityLevel === wireNist,
    detail:
      wireNist === undefined
        ? "wire omits nistQuantumSecurityLevel — DTO must not invent"
        : `dto=${dto.nistQuantumSecurityLevel ?? "∅"} wire=${wireNist}`,
  });

  // CBOM-EX-025: sourcePath + numeric keySize Wire→DTO (no invent).
  const wireSourcePath = wireProps.get("pqcmigrate:source-path");
  findings.push({
    axis: "sourcePath",
    assetId: id,
    ok:
      wireSourcePath === undefined
        ? dto.sourcePath === undefined
        : dto.sourcePath === wireSourcePath,
    detail:
      wireSourcePath === undefined
        ? "wire omits source-path — DTO must not invent"
        : `dto=${dto.sourcePath ?? "∅"} wire=${wireSourcePath}`,
  });

  const wireKeySize = parseNumericKeySize(wireAp?.parameterSetIdentifier);
  findings.push({
    axis: "keySize",
    assetId: id,
    ok:
      wireKeySize === undefined
        ? dto.keySize === undefined
        : dto.keySize === wireKeySize,
    detail:
      wireKeySize === undefined
        ? "wire parameterSetIdentifier not numeric — DTO must not invent keySize"
        : `dto=${dto.keySize ?? "∅"} wire=${wireKeySize}`,
  });

  // CBOM-EX-029: detectionCategory + KEX namespaced props Wire→DTO (no invent).
  const wireDetectionCategory = wireProps.get("pqcmigrate:detectionCategory");
  findings.push({
    axis: "detectionCategory",
    assetId: id,
    ok:
      wireDetectionCategory === undefined
        ? dto.detectionCategory === undefined
        : dto.detectionCategory === wireDetectionCategory,
    detail:
      wireDetectionCategory === undefined
        ? "wire omits detectionCategory — DTO must not invent"
        : `dto=${dto.detectionCategory ?? "∅"} wire=${wireDetectionCategory}`,
  });

  const wireNegotiatedKex = wireProps.get("pqcmigrate:negotiatedKeyExchange");
  findings.push({
    axis: "negotiatedKeyExchange",
    assetId: id,
    ok:
      wireNegotiatedKex === undefined
        ? dto.negotiatedKeyExchange === undefined
        : dto.negotiatedKeyExchange === wireNegotiatedKex,
    detail:
      wireNegotiatedKex === undefined
        ? "wire omits negotiatedKeyExchange — DTO must not invent"
        : `dto=${dto.negotiatedKeyExchange ?? "∅"} wire=${wireNegotiatedKex}`,
  });

  const wireSelectedKexGroup = wireProps.get(
    "pqcmigrate:selectedKeyExchangeGroup",
  );
  findings.push({
    axis: "selectedKeyExchangeGroup",
    assetId: id,
    ok:
      wireSelectedKexGroup === undefined
        ? dto.selectedKeyExchangeGroup === undefined
        : dto.selectedKeyExchangeGroup === wireSelectedKexGroup,
    detail:
      wireSelectedKexGroup === undefined
        ? "wire omits selectedKeyExchangeGroup — DTO must not invent"
        : `dto=${dto.selectedKeyExchangeGroup ?? "∅"} wire=${wireSelectedKexGroup}`,
  });

  // CBOM-EX-031: certificateProperties identity / validity / format Wire→DTO.
  const wireCp = wireComponent?.cryptoProperties?.certificateProperties;
  const certAxes: Array<{
    axis: CbomFieldFidelityAxis;
    wire?: string;
    dto?: string;
  }> = [
    {
      axis: "subjectName",
      wire: wireCp?.subjectName,
      dto: dto.subjectName,
    },
    {
      axis: "issuerName",
      wire: wireCp?.issuerName,
      dto: dto.issuerName,
    },
    {
      axis: "notValidBefore",
      wire: wireCp?.notValidBefore,
      dto: dto.notValidBefore,
    },
    {
      axis: "notValidAfter",
      wire: wireCp?.notValidAfter,
      dto: dto.notValidAfter,
    },
    {
      axis: "certificateFormat",
      wire: wireCp?.certificateFormat,
      dto: dto.certificateFormat,
    },
    {
      // CBOM-EX-044: prefer certificateFileExtension; deprecated alias fallback.
      axis: "certificateFileExtension",
      wire:
        wireCp?.certificateFileExtension ?? wireCp?.certificateExtension,
      dto: dto.certificateFileExtension,
    },
    {
      axis: "certificateSerialNumber",
      wire: wireCp?.serialNumber,
      dto: dto.certificateSerialNumber,
    },
  ];
  for (const row of certAxes) {
    findings.push({
      axis: row.axis,
      assetId: id,
      ok:
        row.wire === undefined
          ? row.dto === undefined
          : row.dto === row.wire,
      detail:
        row.wire === undefined
          ? `wire omits ${row.axis} — DTO must not invent`
          : `dto=${row.dto ?? "∅"} wire=${row.wire}`,
    });
  }

  // CBOM-EX-032: TLS handshake companions + discoverySources Wire→DTO.
  const wireOffered = wireProps.get("pqcmigrate:offeredKeyExchangeGroups");
  const wireOfferedList = wireOffered
    ? wireOffered
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .sort()
    : undefined;
  findings.push({
    axis: "offeredKeyExchangeGroups",
    assetId: id,
    ok:
      wireOfferedList === undefined
        ? dto.offeredKeyExchangeGroups === undefined ||
          dto.offeredKeyExchangeGroups.length === 0
        : sortedEq(dto.offeredKeyExchangeGroups, wireOfferedList),
    detail:
      wireOfferedList === undefined
        ? "wire omits offeredKeyExchangeGroups — DTO must not invent"
        : `dto=${(dto.offeredKeyExchangeGroups ?? []).join(",") || "∅"}`,
  });

  const wireNegSig = wireProps.get("pqcmigrate:negotiatedSignatureScheme");
  findings.push({
    axis: "negotiatedSignatureScheme",
    assetId: id,
    ok:
      wireNegSig === undefined
        ? dto.negotiatedSignatureScheme === undefined
        : dto.negotiatedSignatureScheme === wireNegSig,
    detail:
      wireNegSig === undefined
        ? "wire omits negotiatedSignatureScheme — DTO must not invent"
        : `dto=${dto.negotiatedSignatureScheme ?? "∅"} wire=${wireNegSig}`,
  });

  const wireHandshake = wireProps.get("pqcmigrate:handshakeCompleteness");
  findings.push({
    axis: "handshakeCompleteness",
    assetId: id,
    ok:
      wireHandshake === undefined
        ? dto.handshakeCompleteness === undefined
        : dto.handshakeCompleteness === wireHandshake,
    detail:
      wireHandshake === undefined
        ? "wire omits handshakeCompleteness — DTO must not invent"
        : `dto=${dto.handshakeCompleteness ?? "∅"} wire=${wireHandshake}`,
  });

  const wireCertPub =
    wireProps.get("pqcmigrate:certificatePublicKeyAlgorithm") ??
    wireProps.get("pqcmigrate:publicKeyAlgorithm");
  findings.push({
    axis: "certificatePublicKeyAlgorithm",
    assetId: id,
    ok:
      wireCertPub === undefined
        ? dto.certificatePublicKeyAlgorithm === undefined
        : dto.certificatePublicKeyAlgorithm === wireCertPub,
    detail:
      wireCertPub === undefined
        ? "wire omits certificatePublicKeyAlgorithm — DTO must not invent"
        : `dto=${dto.certificatePublicKeyAlgorithm ?? "∅"} wire=${wireCertPub}`,
  });

  const wireSources = wireProps.get("pqcmigrate:discoverySources");
  const wireSourcesList = wireSources
    ? wireSources
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
        .sort()
    : undefined;
  findings.push({
    axis: "discoverySources",
    assetId: id,
    ok:
      wireSourcesList === undefined
        ? dto.discoverySources === undefined || dto.discoverySources.length === 0
        : sortedEq(dto.discoverySources, wireSourcesList),
    detail:
      wireSourcesList === undefined
        ? "wire omits discoverySources — DTO must not invent"
        : `dto=${(dto.discoverySources ?? []).join(",") || "∅"}`,
  });

  // CBOM-EX-035: semantic companions Wire→DTO (no invent).
  const wireAlgoMeaning = wireProps.get("pqcmigrate:algorithmMeaning");
  findings.push({
    axis: "algorithmMeaning",
    assetId: id,
    ok:
      wireAlgoMeaning === undefined
        ? dto.algorithmMeaning === undefined
        : dto.algorithmMeaning === wireAlgoMeaning,
    detail:
      wireAlgoMeaning === undefined
        ? "wire omits algorithmMeaning — DTO must not invent"
        : `dto=${dto.algorithmMeaning ?? "∅"} wire=${wireAlgoMeaning}`,
  });

  const wireConflicts = wireProps.get("pqcmigrate:conflicts");
  const wireConflictsList = wireConflicts
    ? wireConflicts
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean)
        .sort()
    : undefined;
  findings.push({
    axis: "conflicts",
    assetId: id,
    ok:
      wireConflictsList === undefined
        ? dto.conflicts === undefined || dto.conflicts.length === 0
        : sortedEq(dto.conflicts, wireConflictsList),
    detail:
      wireConflictsList === undefined
        ? "wire omits conflicts — DTO must not invent"
        : `dto=${(dto.conflicts ?? []).join(" | ") || "∅"}`,
  });

  const wireCertSig = wireProps.get("pqcmigrate:certificateSignatureAlgorithm");
  findings.push({
    axis: "certificateSignatureAlgorithm",
    assetId: id,
    ok:
      wireCertSig === undefined
        ? dto.certificateSignatureAlgorithm === undefined
        : dto.certificateSignatureAlgorithm === wireCertSig,
    detail:
      wireCertSig === undefined
        ? "wire omits certificateSignatureAlgorithm — DTO must not invent"
        : `dto=${dto.certificateSignatureAlgorithm ?? "∅"} wire=${wireCertSig}`,
  });

  const wireNegCipher = wireProps.get("pqcmigrate:negotiatedCipher");
  findings.push({
    axis: "negotiatedCipher",
    assetId: id,
    ok:
      wireNegCipher === undefined
        ? dto.negotiatedCipher === undefined
        : dto.negotiatedCipher === wireNegCipher,
    detail:
      wireNegCipher === undefined
        ? "wire omits negotiatedCipher — DTO must not invent"
        : `dto=${dto.negotiatedCipher ?? "∅"} wire=${wireNegCipher}`,
  });

  // CBOM-EX-039: component.description Wire→DTO (cycle id stays CBOM-EX-035).
  const wireDescription = wireComponent?.description;
  findings.push({
    axis: "description",
    assetId: id,
    ok:
      wireDescription === undefined
        ? dto.description === undefined
        : dto.description === wireDescription,
    detail:
      wireDescription === undefined
        ? "wire omits description — DTO must not invent"
        : `dto=${dto.description ?? "∅"} wire=${wireDescription}`,
  });

  // CBOM-EX-050: group/purl/licenses Wire→DTO (cycle id stays CBOM-EX-035).
  const wireGroup = wireComponent?.group;
  findings.push({
    axis: "group",
    assetId: id,
    ok:
      wireGroup === undefined
        ? dto.group === undefined
        : dto.group === wireGroup,
    detail:
      wireGroup === undefined
        ? "wire omits group — DTO must not invent"
        : `dto=${dto.group ?? "∅"} wire=${wireGroup}`,
  });
  const wirePurl = wireComponent?.purl;
  findings.push({
    axis: "purl",
    assetId: id,
    ok:
      wirePurl === undefined ? dto.purl === undefined : dto.purl === wirePurl,
    detail:
      wirePurl === undefined
        ? "wire omits purl — DTO must not invent"
        : `dto=${dto.purl ?? "∅"} wire=${wirePurl}`,
  });
  const wireLicenses = wireComponent?.licenses;
  findings.push({
    axis: "licenses",
    assetId: id,
    ok:
      wireLicenses === undefined
        ? dto.licenses === undefined
        : JSON.stringify(dto.licenses ?? null) ===
          JSON.stringify(wireLicenses),
    detail:
      wireLicenses === undefined
        ? "wire omits licenses — DTO must not invent"
        : `dto licenses match wire (${wireLicenses.length})`,
  });

  // CBOM-EX-049: externalRef[0] hashes/properties Wire→DTO.
  const wireHashes = wireComponent?.externalReferences?.[0]?.hashes;
  findings.push({
    axis: "externalReferenceHashes",
    assetId: id,
    ok:
      wireHashes === undefined
        ? dto.externalReferenceHashes === undefined
        : JSON.stringify(dto.externalReferenceHashes ?? null) ===
          JSON.stringify(wireHashes),
    detail:
      wireHashes === undefined
        ? "wire omits externalRef hashes — DTO must not invent"
        : `dto hashes match wire (${wireHashes.length})`,
  });
  const wireRefProps = wireComponent?.externalReferences?.[0]?.properties;
  findings.push({
    axis: "externalReferenceProperties",
    assetId: id,
    ok:
      wireRefProps === undefined
        ? dto.externalReferenceProperties === undefined
        : JSON.stringify(dto.externalReferenceProperties ?? null) ===
          JSON.stringify(wireRefProps),
    detail:
      wireRefProps === undefined
        ? "wire omits externalRef properties — DTO must not invent"
        : `dto properties match wire (${wireRefProps.length})`,
  });

  // CBOM-EX-043: evidenceReference Wire→DTO (cycle id stays CBOM-EX-035).
  // Prefer namespaced prop, then externalReferences[0].url; else bom-ref only.
  const wireEvidenceProp = wireProps.get("pqcmigrate:evidence-reference");
  const wireExternalUrl = wireComponent?.externalReferences?.[0]?.url;
  const wireEvidence = wireEvidenceProp ?? wireExternalUrl ?? undefined;
  const wireBomRef =
    wireComponent?.["bom-ref"] ?? `pqcmigrate:discovery:${id}`;
  const expectedEvidenceReference = wireEvidence ?? wireBomRef;
  findings.push({
    axis: "evidenceReference",
    assetId: id,
    ok: dto.evidenceReference === expectedEvidenceReference,
    detail:
      wireEvidence === undefined
        ? `wire omits evidence URL — DTO must use bom-ref fallback only (dto=${dto.evidenceReference} bom-ref=${wireBomRef})`
        : `dto=${dto.evidenceReference} wire=${wireEvidence}`,
  });

  const expectedSlots = asset.evidence.length;
  findings.push({
    axis: "evidenceSlotCount",
    assetId: id,
    ok: (dto.evidenceSlots?.length ?? 0) === expectedSlots,
    detail: `dto=${dto.evidenceSlots?.length ?? 0} inventory=${expectedSlots}`,
  });

  const inventoryObs = new Set(asset.observationIds ?? []);
  const slotObs = (dto.evidenceSlots ?? [])
    .map((s) => s.observationId)
    .filter((x): x is string => Boolean(x));
  findings.push({
    axis: "evidenceSlotObservationIds",
    assetId: id,
    ok: inventoryObs.size === 0 || slotObs.every((o) => inventoryObs.has(o)),
    detail: "slot observationIds subset of inventory observationIds",
  });

  findings.push({
    axis: "confidencePolicy",
    assetId: id,
    ok:
      expectedSlots === 0
        ? true
        : dto.confidencePolicy === "per-evidence-only" &&
          dto.confidence === "unverified",
    detail: `policy=${dto.confidencePolicy ?? "∅"} confidence=${dto.confidence}`,
  });

  findings.push({
    axis: "privateKeysNever",
    assetId: id,
    ok: !/BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/i.test(exportJson),
    detail: "export JSON must not contain private key PEM",
  });

  return findings;
}

/**
 * Score discovery inventory → CBOM → ingest DTO field fidelity.
 * Companion algorithm components are scored only via signatureAlgorithmDependsOn.
 */
export function scoreDiscoveryCbomFieldFidelity(
  inventory: DiscoveryRunResult,
  options?: { specVersion?: CbomSpecVersion; document?: CbomDocument },
): CbomFieldFidelityReport {
  const doc = options?.document ?? discoveryInventoryToCbom(inventory, options);
  const exportJson = JSON.stringify(doc);
  const ingested = ingestCbom(doc);
  const byAssetId = new Map<string, CbomIngestedAsset>();
  for (const a of ingested.assets) {
    if (a.discoveryAssetId) byAssetId.set(a.discoveryAssetId, a);
  }
  const byBomRef = new Map<string, CbomComponent>();
  for (const c of doc.components ?? []) {
    byBomRef.set(c["bom-ref"], c);
  }
  const known = new Set(inventory.assets.map((a) => a.assetId));
  const findings: CbomFieldFidelityFinding[] = [];
  for (const asset of inventory.assets) {
    findings.push(
      ...scoreAsset(
        asset,
        byAssetId.get(asset.assetId),
        known,
        exportJson,
        byBomRef.get(`pqcmigrate:discovery:${asset.assetId}`),
      ),
    );
  }
  return {
    cycleId: CBOM_FIELD_FIDELITY_CYCLE_ID,
    ok: findings.every((f) => f.ok) && ingested.ok,
    scoredAssets: inventory.assets.length,
    findings,
  };
}

/**
 * Convert correlated passive TLS events into discovery CryptographicAsset observations.
 *
 * SEM-01 / SEM-02: negotiated key exchange, offered groups, certificate public key,
 * and certificate signature remain independent dimensions. Certificate PK never
 * overwrites negotiated KEX; offered groups never become selected/negotiated.
 */

import { createHash } from "node:crypto";
import { applyClassification, familyOf } from "../../classify";
import { calibrateConfidence, confidenceNotes } from "../../confidence";
import { computeCertificateAssetId } from "../../identity";
import type { DiscoveryEvidence, DiscoveryObservation } from "../../types";
import { assertPassiveNetworkHonesty } from "../passive-network-honesty";
import { isGreaseTlsIdentifier } from "./adapters/common";
import type { CorrelatedPassiveObservation } from "./correlate";
import type { NormalizedPassiveEvent } from "./types";

/** Shared honesty banner — local passive telemetry ≠ live capture / runtime estate proof. */
export const PASSIVE_TELEMETRY_ONLY_NOTE =
  "Local passive telemetry only — not live capture, not decryption, not proof of runtime estate completeness" as const;

function provisionalId(parts: string[]): string {
  return createHash("sha256").update(parts.join("|")).digest("hex").slice(0, 32);
}

function hybridOrPqFromGroup(group?: string): {
  parameterSet?: string;
  algorithm?: string;
  notes: string[];
  opaque: boolean;
} {
  if (!group) return { notes: [], opaque: false };
  if (isGreaseTlsIdentifier(group)) {
    return {
      algorithm: group,
      notes: [`GREASE key-exchange identifier preserved as opaque: ${group}`],
      opaque: true,
    };
  }
  const g = group.toUpperCase();
  const notes: string[] = [];
  if (g.includes("X25519") && (g.includes("MLKEM") || g.includes("ML-KEM") || g.includes("KYBER"))) {
    return {
      algorithm: "X25519+ML-KEM",
      parameterSet: g.includes("768") ? "ML-KEM-768" : undefined,
      notes: ["Hybrid key establishment selected in telemetry (classical + PQC component)."],
      opaque: false,
    };
  }
  if (g.includes("MLKEM") || g.includes("ML-KEM") || g.includes("KYBER")) {
    return {
      algorithm: "ML-KEM",
      parameterSet: g.includes("1024")
        ? "ML-KEM-1024"
        : g.includes("768")
          ? "ML-KEM-768"
          : g.includes("512")
            ? "ML-KEM-512"
            : undefined,
      notes: ["Post-quantum key establishment group selected in telemetry."],
      opaque: false,
    };
  }
  if (
    g.includes("X25519") ||
    g.includes("P-256") ||
    g.includes("SECP256") ||
    g === "ECDHE" ||
    g === "DHE" ||
    g === "RSA"
  ) {
    return {
      algorithm: g === "ECDHE" || g === "DHE" || g === "RSA" ? g : group,
      notes: ["Classical key-exchange group/mechanism."],
      opaque: false,
    };
  }
  notes.push(`Key-exchange group recorded as opaque identifier: ${group}`);
  return { algorithm: group, notes, opaque: true };
}

export function correlatedToObservations(
  correlated: CorrelatedPassiveObservation[],
  ctx: { runId: string; nowIso: string },
): DiscoveryObservation[] {
  const out: DiscoveryObservation[] = [];

  for (const corr of correlated) {
    const ev = corr.primary;
    const tls = ev.tls;
    if (!tls) continue;

    const endpointHost =
      tls.serverName ||
      ev.connection.destinationAddress ||
      "unknown-passive-endpoint";
    const endpointPort = ev.connection.destinationPort ?? 443;
    const endpoint = `${endpointHost}:${endpointPort}`;

    const selectedGroup = tls.selectedKeyExchangeGroup;
    const offeredGroups = tls.advertisedKeyExchangeGroups ?? [];
    const kex = hybridOrPqFromGroup(selectedGroup);

    // Negotiated KEX only when selection evidence exists AND handshake is established.
    const handshakeComplete = tls.handshakeStatus === "established";
    const negotiatedKeyExchange =
      selectedGroup && handshakeComplete ? kex.algorithm : undefined;

    const certPk = tls.certificatePublicKeyAlgorithm;
    const certSig = tls.certificateSignatureAlgorithm;
    const negotiatedSig = tls.selectedSignatureScheme;

    // SEM-02: negotiated KEX takes precedence for primary posture; cert PK never overwrites it.
    const postureAlgorithm = negotiatedKeyExchange ?? certPk ?? "UNKNOWN";
    const parameterSet = negotiatedKeyExchange ? kex.parameterSet : undefined;

    const primaryCal = calibrateConfidence({
      collectorId: "passive-network",
      observationKind: "PARSED_FROM_TELEMETRY",
      method: `${ev.provider}:tls-handshake`,
      handshakeCompleteness: tls.handshakeStatus,
    });
    const evidence: DiscoveryEvidence[] = [
      {
        collectorId: "passive-network",
        collectorVersion: "0.1.0",
        runId: ctx.runId,
        observedAt: ev.observedAt ?? ctx.nowIso,
        scopeId: "passive-telemetry",
        method: `${ev.provider}:tls-handshake`,
        observationKind: "PARSED_FROM_TELEMETRY",
        sourceReference: ev.source.sourcePath,
        contentFingerprint: ev.source.sourceArtifactHash,
        confidence: primaryCal.confidence,
        confidenceBand: primaryCal.band,
        confidenceBasis: primaryCal.basis,
        notes: [
          ...confidenceNotes(primaryCal),
          PASSIVE_TELEMETRY_ONLY_NOTE,
          `provider=${ev.provider}`,
          `record=${ev.source.sourceRecordId ?? ev.eventId}`,
          `sensors=${corr.sensorIds.join(",") || "unspecified"}`,
          ...ev.limitations,
          ...corr.unresolvedIdentity,
          ...corr.supporting.map(
            (s) => `supporting-sensor:${s.source.sensorId ?? s.source.sourcePath}`,
          ),
        ],
      },
    ];

    for (const s of corr.supporting) {
      const supportCal = calibrateConfidence({
        collectorId: "passive-network",
        observationKind: "PARSED_FROM_TELEMETRY",
        method: `${s.provider}:supporting-sensor`,
      });
      evidence.push({
        collectorId: "passive-network",
        collectorVersion: "0.1.0",
        runId: ctx.runId,
        observedAt: s.observedAt ?? ctx.nowIso,
        scopeId: "passive-telemetry",
        method: `${s.provider}:supporting-sensor`,
        observationKind: "PARSED_FROM_TELEMETRY",
        sourceReference: s.source.sourcePath,
        contentFingerprint: s.source.sourceArtifactHash,
        confidence: supportCal.confidence,
        confidenceBand: supportCal.band,
        confidenceBasis: supportCal.basis,
        notes: [
          ...confidenceNotes(supportCal),
          PASSIVE_TELEMETRY_ONLY_NOTE,
          `Distinct sensor evidence for same correlation ${corr.correlationId}`,
        ],
      });
    }

    const extraReasons: string[] = [
      `Passive ${ev.provider} telemetry`,
      handshakeComplete
        ? "Handshake marked established in telemetry"
        : `Handshake status: ${tls.handshakeStatus}`,
      ...kex.notes,
    ];
    if (offeredGroups.length) {
      extraReasons.push(
        `Client offered ${offeredGroups.length} key-exchange group(s); offers are capabilities only.`,
      );
    }
    if (certPk && negotiatedKeyExchange) {
      extraReasons.push(
        `Certificate public-key algorithm (${certPk}) recorded separately from negotiated key exchange.`,
      );
    }
    if (!negotiatedKeyExchange && certPk) {
      extraReasons.push(
        "Negotiated key exchange unknown; algorithm field reflects certificate public-key metadata only.",
      );
    }
    if (!negotiatedKeyExchange && !certPk && tls.negotiatedCipherSuite) {
      extraReasons.push(
        "TLS cipher/version observed without key-exchange group or certificate public key.",
      );
    }

    const cryptographicEvidenceStatus = {
      negotiatedKeyExchange: negotiatedKeyExchange ? "observed" : "unknown",
      selectedKeyExchangeGroup: selectedGroup ? "observed" : "unknown",
      offeredKeyExchangeGroups: offeredGroups.length ? "observed" : "unknown",
      certificatePublicKeyAlgorithm: certPk ? "observed" : "unknown",
      certificateSignatureAlgorithm: certSig ? "observed" : "unknown",
      negotiatedSignatureScheme: negotiatedSig ? "observed" : "unknown",
      negotiatedCipherSuite: tls.negotiatedCipherSuite ? "observed" : "unknown",
    };

    // Quantum posture follows negotiated KEX when present; never cert PK alone for KEX role.
    const classifyAlg = negotiatedKeyExchange ?? (certPk ? certPk : postureAlgorithm);

    const certFp = ev.certificates?.[0]?.fingerprintSha256;
    const environment = "unknown";
    const relatedAssetIds: string[] = [];
    if (certFp) {
      relatedAssetIds.push(computeCertificateAssetId(certFp, environment));
    }

    const classified = applyClassification({
      assetType: "tls-endpoint" as const,
      algorithm: postureAlgorithm,
      algorithmFamily: familyOf(classifyAlg),
      signatureAlgorithm: certSig,
      negotiatedKeyExchange,
      selectedKeyExchangeGroup: selectedGroup,
      offeredKeyExchangeGroups: offeredGroups.length ? [...offeredGroups] : undefined,
      certificatePublicKeyAlgorithm: certPk,
      negotiatedSignatureScheme: negotiatedSig,
      handshakeCompleteness: tls.handshakeStatus,
      parameterSet,
      protocol: "TLS",
      protocolVersion: tls.negotiatedVersion,
      negotiatedCipher: tls.negotiatedCipherSuite,
      roles: ["tls" as const],
      subject: ev.certificates?.[0]?.subject ?? tls.serverName,
      issuer: ev.certificates?.[0]?.issuer,
      fingerprintSha256: certFp,
      endpoint,
      environment,
      discoverySources: [`passive-network:${ev.provider}`],
      evidence,
      observationKind: "PARSED_FROM_TELEMETRY" as const,
      quantumClassification: "UNKNOWN" as const,
      migrationPriority: 0,
      classificationReasons: [] as string[],
      relatedAssetIds,
      metadata: {
        passiveOnly: "true",
        liveCapture: "false",
        runtimeUseAsserted: "false",
        passiveProvider: ev.provider,
        connectionId: ev.connection.connectionId ?? "",
        observedRole: ev.connection.observedRole ?? "server",
        selectedKeyExchangeGroup: selectedGroup ?? "",
        offeredKeyExchangeGroups: offeredGroups.join(","),
        advertisedOnly: offeredGroups.length && !negotiatedKeyExchange ? "true" : "false",
        negotiated: handshakeComplete ? "true" : "unknown",
        certificatePublicKeyAlgorithm: certPk ?? "",
        certificateSignatureAlgorithm: certSig ?? "",
        negotiatedSignatureScheme: negotiatedSig ?? "",
        negotiatedKeyExchange: negotiatedKeyExchange ?? "",
        algorithmMeaning: negotiatedKeyExchange
          ? "negotiated-key-exchange"
          : certPk
            ? "certificate-public-key"
            : "unknown",
        cryptographicEvidenceStatus: JSON.stringify(cryptographicEvidenceStatus),
        correlationId: corr.correlationId,
        unresolvedIdentity: corr.unresolvedIdentity.join("; "),
        sourceArtifactHash: ev.source.sourceArtifactHash,
        sourceArtifactByteLength: String(ev.source.sourceArtifactByteLength ?? ""),
        sourceRecordId: ev.source.sourceRecordId ?? ev.eventId,
        fieldProvenance: JSON.stringify(tls.fieldProvenance ?? {}),
        identityModel: "tls-service-vs-certificate",
        certificateAssetId: relatedAssetIds[0] ?? "",
      },
    });

    const draft = {
      ...classified,
      classificationReasons: [
        ...new Set([...classified.classificationReasons, ...extraReasons]),
      ],
    };

    const pid = provisionalId([
      "passive",
      ev.provider,
      endpoint,
      environment,
      tls.negotiatedVersion ?? "",
      tls.negotiatedCipherSuite ?? "",
      selectedGroup ?? "",
      negotiatedKeyExchange ?? "",
      certPk ?? "",
      certFp ?? "",
    ]);

    // L-PASSIVE-INVENT-SOT: fail-closed invent assert at emission.
    assertPassiveNetworkHonesty({
      observationKind: draft.observationKind,
      metadata: draft.metadata,
      notes: draft.evidence.flatMap((e) => e.notes ?? []),
    });
    out.push({
      observationId: provisionalId(["obs", corr.correlationId, ev.eventId]),
      provisionalId: pid,
      asset: draft,
    });

    // Emit companion certificate material observation (shared across services).
    if (certFp) {
      const certEvidence: DiscoveryEvidence[] = evidence.map((e) => ({
        ...e,
        method: `${ev.provider}:certificate-metadata`,
        notes: [
          ...(e.notes ?? []),
          PASSIVE_TELEMETRY_ONLY_NOTE,
          "Certificate material related from passive TLS telemetry; not a negotiated KEX observation.",
        ],
      }));
      const certClassified = applyClassification({
        assetType: "certificate" as const,
        algorithm: certPk ?? "UNKNOWN",
        algorithmFamily: familyOf(certPk ?? "UNKNOWN"),
        signatureAlgorithm: certSig,
        certificatePublicKeyAlgorithm: certPk,
        roles: ["certificate-authentication" as const],
        subject: ev.certificates?.[0]?.subject ?? tls.serverName,
        issuer: ev.certificates?.[0]?.issuer,
        fingerprintSha256: certFp,
        environment,
        discoverySources: [`passive-network:${ev.provider}`],
        evidence: certEvidence,
        observationKind: "PARSED_FROM_TELEMETRY" as const,
        quantumClassification: "UNKNOWN" as const,
        migrationPriority: 0,
        classificationReasons: [
          "Certificate identity derived from passive TLS certificate metadata.",
        ],
        relatedAssetIds: [],
        metadata: {
          passiveOnly: "true",
          liveCapture: "false",
          runtimeUseAsserted: "false",
          passiveProvider: ev.provider,
          relatedServiceEndpoint: endpoint,
          identityModel: "certificate-material",
          sourceArtifactHash: ev.source.sourceArtifactHash,
          sourceArtifactByteLength: String(ev.source.sourceArtifactByteLength ?? ""),
        },
      });
      const certAsset = {
        ...certClassified,
        assetId: computeCertificateAssetId(certFp, environment),
      };
      assertPassiveNetworkHonesty({
        observationKind: certAsset.observationKind,
        metadata: certAsset.metadata,
        notes: certAsset.evidence.flatMap((e) => e.notes ?? []),
      });
      out.push({
        observationId: provisionalId([
          "obs-cert",
          corr.correlationId,
          ev.eventId,
          certFp,
        ]),
        provisionalId: provisionalId(["cert", certFp, environment]),
        asset: certAsset,
      });
    }
  }

  return out;
}

/** Flow-only events never become TLS crypto assets — expose as collector notes via failures/stats only. */
export function assertNoTlsFromFlowOnly(flowOnly: NormalizedPassiveEvent[]): void {
  for (const ev of flowOnly) {
    if (ev.cryptographicEvidence) {
      throw new Error(`flow-only bucket contained cryptographicEvidence: ${ev.eventId}`);
    }
  }
}

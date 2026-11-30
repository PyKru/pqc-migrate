/**
 * Convert correlated passive TLS events into discovery CryptographicAsset observations.
 */

import { createHash } from "node:crypto";
import { applyClassification, familyOf } from "../../classify";
import type { DiscoveryEvidence, DiscoveryObservation } from "../../types";
import type { CorrelatedPassiveObservation } from "./correlate";
import type { NormalizedPassiveEvent } from "./types";

function provisionalId(parts: string[]): string {
  return createHash("sha256").update(parts.join("|")).digest("hex").slice(0, 32);
}

function hybridOrPqFromGroup(group?: string): {
  parameterSet?: string;
  algorithm?: string;
  notes: string[];
} {
  if (!group) return { notes: [] };
  const g = group.toUpperCase();
  const notes: string[] = [];
  if (g.includes("X25519") && (g.includes("MLKEM") || g.includes("ML-KEM") || g.includes("KYBER"))) {
    return {
      algorithm: "X25519+ML-KEM",
      parameterSet: g.includes("768") ? "ML-KEM-768" : undefined,
      notes: ["Hybrid key establishment selected in telemetry (classical + PQC component)."],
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
    };
  }
  if (g.includes("X25519") || g.includes("P-256") || g.includes("SECP256") || g === "ECDHE") {
    return { algorithm: g === "ECDHE" ? "ECDHE" : group, notes: ["Classical key-exchange group/mechanism."] };
  }
  notes.push(`Key-exchange group recorded as opaque identifier: ${group}`);
  return { algorithm: group, notes };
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

    const kex = hybridOrPqFromGroup(tls.selectedKeyExchangeGroup);
    const algorithm =
      tls.certificatePublicKeyAlgorithm ||
      kex.algorithm ||
      (tls.negotiatedCipherSuite ? "TLS" : "UNKNOWN");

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
        confidence: tls.handshakeStatus === "established" ? 0.85 : 0.55,
        notes: [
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
        confidence: 0.7,
        notes: [`Distinct sensor evidence for same correlation ${corr.correlationId}`],
      });
    }

    const roles = ["tls" as const];
    const draft = applyClassification({
      assetType: "tls-endpoint" as const,
      algorithm,
      algorithmFamily: familyOf(algorithm),
      signatureAlgorithm: tls.certificateSignatureAlgorithm,
      parameterSet: kex.parameterSet,
      protocol: "TLS",
      protocolVersion: tls.negotiatedVersion,
      negotiatedCipher: tls.negotiatedCipherSuite,
      roles,
      subject: ev.certificates?.[0]?.subject ?? tls.serverName,
      issuer: ev.certificates?.[0]?.issuer,
      fingerprintSha256: ev.certificates?.[0]?.fingerprintSha256,
      endpoint,
      environment: "unknown",
      discoverySources: [`passive-network:${ev.provider}`],
      evidence,
      observationKind: "PARSED_FROM_TELEMETRY" as const,
      quantumClassification: "UNKNOWN" as const,
      migrationPriority: 0,
      classificationReasons: [
        `Passive ${ev.provider} telemetry`,
        tls.handshakeStatus === "established"
          ? "Handshake marked established in telemetry"
          : `Handshake status: ${tls.handshakeStatus}`,
        ...kex.notes,
      ],
      relatedAssetIds: [] as string[],
      metadata: {
        passiveOnly: "true",
        passiveProvider: ev.provider,
        connectionId: ev.connection.connectionId ?? "",
        observedRole: ev.connection.observedRole ?? "server",
        selectedKeyExchangeGroup: tls.selectedKeyExchangeGroup ?? "",
        advertisedOnly: "false",
        negotiated: tls.handshakeStatus === "established" ? "true" : "unknown",
        correlationId: corr.correlationId,
        unresolvedIdentity: corr.unresolvedIdentity.join("; "),
        sourceArtifactHash: ev.source.sourceArtifactHash,
        fieldProvenance: JSON.stringify(tls.fieldProvenance ?? {}),
      },
    });

    const pid = provisionalId([
      "passive",
      ev.provider,
      endpoint,
      tls.negotiatedVersion ?? "",
      tls.negotiatedCipherSuite ?? "",
      tls.selectedKeyExchangeGroup ?? "",
      ev.certificates?.[0]?.fingerprintSha256 ?? "",
    ]);

    out.push({
      observationId: provisionalId(["obs", corr.correlationId, ev.eventId]),
      provisionalId: pid,
      asset: draft,
    });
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

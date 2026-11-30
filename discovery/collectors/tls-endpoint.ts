import { createHash } from "node:crypto";
import { assessTlsEndpoint } from "../../infrastructure/tls/endpoint";
import { applyClassification, familyOf } from "../classify";
import type {
  CryptographicRole,
  DiscoveryEvidence,
  DiscoveryObservation,
} from "../types";
import {
  COLLECTOR_VERSION,
  type CollectorResult,
  type DiscoveryCollector,
} from "./contract";

export const tlsEndpointCollector: DiscoveryCollector = {
  id: "tls-endpoint",
  version: COLLECTOR_VERSION,
  async collect(ctx): Promise<CollectorResult> {
    const observations: DiscoveryObservation[] = [];
    const failures: CollectorResult["failures"] = [];

    if (ctx.scope.tlsEndpoints.length === 0) {
      return {
        collectorId: "tls-endpoint",
        observations: [],
        failures: [
          {
            collectorId: "tls-endpoint",
            status: "skipped",
            code: "NO_TARGETS",
            message: "no allowlisted TLS endpoints in scope",
            retriable: false,
          },
        ],
      };
    }

    for (const target of ctx.scope.tlsEndpoints) {
      try {
        const result = await Promise.race([
          assessTlsEndpoint({
            host: target.host,
            port: target.port,
            maxConnections: Math.min(6, ctx.scope.concurrency + 2),
            timeoutMs: ctx.scope.timeoutMs,
          }),
          new Promise<never>((_, reject) =>
            setTimeout(
              () => reject(Object.assign(new Error("tls timeout"), { code: "TIMEOUT" })),
              ctx.scope.timeoutMs + 500,
            ),
          ),
        ]);

        const endpoint = `${target.host}:${target.port}`;
        const cert = result.observed.certificate;
        const alg = cert?.publicKeyAlgorithm ?? "unknown";
        const negotiated = result.observed.defaultNegotiation;

        const endpointObs = applyClassification({
          assetType: "tls-endpoint" as const,
          algorithm: alg,
          algorithmFamily: familyOf(alg),
          protocol: "TLS",
          protocolVersion: negotiated?.protocol,
          negotiatedCipher: negotiated?.cipher,
          roles: ["tls", "certificate-authentication"] satisfies CryptographicRole[],
          subject: cert?.subject,
          issuer: cert?.issuer,
          validTo: cert?.validTo
            ? new Date(cert.validTo).toISOString()
            : undefined,
          endpoint,
          discoverySources: ["tls-endpoint"],
          observationKind: "DIRECTLY_OBSERVED" as const,
          quantumClassification: "UNKNOWN" as const,
          migrationPriority: 0,
          classificationReasons: [] as string[],
          evidence: [
            {
              collectorId: "tls-endpoint",
              collectorVersion: COLLECTOR_VERSION,
              runId: ctx.runId,
              observedAt: ctx.nowIso,
              scopeId: ctx.scope.scopeId,
              method: "authorized-tls-probe",
              observationKind: "DIRECTLY_OBSERVED",
              sourceReference: endpoint,
              confidence: 0.9,
              notes: [
                `subjectPublicKeyAlgorithm=${alg} (certificate property, not key exchange)`,
                `negotiatedProtocol=${negotiated?.protocol ?? "unknown"}`,
                `negotiatedCipher=${negotiated?.cipher ?? "unknown"}`,
                `probeAcceptedCiphers=${result.observed.ciphersAccepted.length} (budgeted negotiations, not advertisement)`,
                `peerAuthorized=${negotiated?.authorizedPeer ?? false}`,
                ...result.inferred.map((i) => `inferred:${i}`),
              ],
            } satisfies DiscoveryEvidence,
          ],
          metadata: {
            ciphersAccepted: result.observed.ciphersAccepted.slice(0, 8).join(","),
            algorithmMeaning: "peer-certificate-public-key",
          },
        });

        const observationId = createHash("sha256")
          .update(`tls-endpoint|${endpoint}|${negotiated?.cipher ?? ""}`)
          .digest("hex")
          .slice(0, 32);

        observations.push({
          observationId,
          provisionalId: observationId.slice(0, 16),
          asset: {
            ...endpointObs,
            roles: [...endpointObs.roles],
            evidence: endpointObs.evidence as DiscoveryEvidence[],
            classificationReasons: [...endpointObs.classificationReasons],
            discoverySources: [...endpointObs.discoverySources],
          },
        });
      } catch (err) {
        const code =
          (err as { code?: string }).code === "TIMEOUT" ? "TIMEOUT" : "TLS_PROBE_FAILED";
        failures.push({
          collectorId: "tls-endpoint",
          status: code === "TIMEOUT" ? "timeout" : "failed",
          code,
          message: err instanceof Error ? err.message : String(err),
          retriable: true,
        });
      }
    }

    return { collectorId: "tls-endpoint", observations, failures };
  },
};

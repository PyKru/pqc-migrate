/**
 * CRI-COLLECT-03 — TLS terminator configuration filesystem provenance bridge.
 *
 * Extends CRI-COLLECT-01 Option A overlay onto a new Model B collector
 * `tls-config`. Attaches optional shared-domain `EvidenceProvenance`
 * onto `DiscoveryEvidence`. Does **not**:
 * - invent a second inventory SoT
 * - write collection profile labels into `EvidenceProvenance.sourceKind`
 * - upgrade trustClass beyond `locally_reproducible`
 * - replace INV-CUST as the exposure CONFIRMED gate
 * - imply certification (`provenanceImpliesCertification` → false)
 * - open certificate or private-key path references
 * - claim negotiated / runtime TLS use
 * - claim live Kubernetes / cloud API inventory
 * - change certificates / ssh / kubernetes-tls / passive-network collectors
 */

import {
  createEvidenceProvenance,
  createEvidenceReference,
  provenanceImpliesCertification,
  type EvidenceProvenance,
  type EvidenceSourceKind,
} from "../../shared/domain/evidence";
import { assertSha256Hex } from "../../shared/domain/evidence/references";
import type { DiscoveryEvidence } from "./types";

export const TLS_CONFIG_COLLECTION_SOURCE_KIND = "filesystem_tls_config" as const;

export const TLS_CONFIG_EVIDENCE_REF_KIND = "discovery-tls-config-artifact" as const;

export type TlsConfigProvenanceBridgeInput = {
  observationId: string;
  executionId: string;
  collectorVersion: string;
  sourceReference: string;
  /** Evidence contentFingerprint — must be 64-char lowercase sha256 hex. */
  contentFingerprint: string;
  observedAt: string;
  method?: string;
  /**
   * Shared provenance sourceKind enum only. Never `filesystem_tls_config`.
   */
  provenanceSourceKind?: Extract<
    EvidenceSourceKind,
    "automated_harness" | "operator_export" | "local_fixture" | "unknown"
  >;
};

/**
 * Build shared EvidenceProvenance for a tls-config observation.
 * trustClass is always `locally_reproducible` for this vertical.
 * Honesty: observations remain PARSED_FROM_CONFIGURATION (terminator
 * config files — not cert parse, not runtime, not negotiated handshake).
 */
export function bridgeTlsConfigSharedProvenance(
  input: TlsConfigProvenanceBridgeInput,
): EvidenceProvenance {
  const digestHex = assertSha256Hex(input.contentFingerprint);
  const evidenceId = `eref:tls-config:${input.observationId}`;
  const ref = createEvidenceReference({
    id: evidenceId,
    kind: TLS_CONFIG_EVIDENCE_REF_KIND,
    digestHex,
    sourcePath: input.sourceReference,
    trustClass: "locally_reproducible",
    createdAt: input.observedAt,
  });
  const provenance = createEvidenceProvenance({
    id: `prov:${input.executionId}:${input.observationId}`,
    sourceKind: input.provenanceSourceKind ?? "automated_harness",
    evidence: ref,
    capturedAt: input.observedAt,
    producedBy: `tls-config@${input.collectorVersion}`,
    method: input.method ?? "tls-terminator-config-parse",
  });
  if (provenanceImpliesCertification(provenance) !== false) {
    throw new Error("tls-config provenance bridge must not imply certification");
  }
  if (provenance.evidence.trustClass !== "locally_reproducible") {
    throw new Error(
      "tls-config provenance bridge forbids trustClass upgrades from config parse",
    );
  }
  if (provenance.sourceKind === ("filesystem_tls_config" as string)) {
    throw new Error(
      "collection profile filesystem_tls_config must not be written to EvidenceProvenance.sourceKind",
    );
  }
  return provenance;
}

/** Attach collectionSourceKind + sharedProvenance onto a tls-config evidence row. */
export function withTlsConfigProvenanceOverlay(
  evidence: DiscoveryEvidence,
  observationId: string,
  options?: {
    provenanceSourceKind?: TlsConfigProvenanceBridgeInput["provenanceSourceKind"];
  },
): DiscoveryEvidence {
  if (!evidence.contentFingerprint) {
    return {
      ...evidence,
      collectionSourceKind: TLS_CONFIG_COLLECTION_SOURCE_KIND,
    };
  }
  const sharedProvenance = bridgeTlsConfigSharedProvenance({
    observationId,
    executionId: evidence.runId,
    collectorVersion: evidence.collectorVersion,
    sourceReference: evidence.sourceReference,
    contentFingerprint: evidence.contentFingerprint,
    observedAt: evidence.observedAt,
    method: evidence.method,
    provenanceSourceKind: options?.provenanceSourceKind,
  });
  return {
    ...evidence,
    collectionSourceKind: TLS_CONFIG_COLLECTION_SOURCE_KIND,
    sharedProvenance,
  };
}

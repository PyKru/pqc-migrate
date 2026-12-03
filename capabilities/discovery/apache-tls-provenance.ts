/**
 * CRI-DISCOVERY-APACHE-TLS-01 — Apache/httpd TLS config provenance bridge.
 *
 * Extends CRI-COLLECT-03 Option A overlay onto sibling Model B collector
 * `apache-tls`. Attaches optional shared-domain `EvidenceProvenance`
 * onto `DiscoveryEvidence`. Does **not**:
 * - invent a second inventory SoT
 * - write collection profile labels into `EvidenceProvenance.sourceKind`
 * - upgrade trustClass beyond `locally_reproducible`
 * - replace INV-CUST as the exposure CONFIRMED gate
 * - imply certification (`provenanceImpliesCertification` → false)
 * - open certificate or private-key path references
 * - claim negotiated / runtime TLS use
 * - claim live Kubernetes / cloud API inventory
 * - merge Model A/B inventories (ADR 0002)
 * - reopen CL-06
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

export const APACHE_TLS_COLLECTION_SOURCE_KIND =
  "filesystem_apache_tls" as const;

export const APACHE_TLS_EVIDENCE_REF_KIND =
  "discovery-apache-tls-artifact" as const;

export type ApacheTlsProvenanceBridgeInput = {
  observationId: string;
  executionId: string;
  collectorVersion: string;
  sourceReference: string;
  /** Evidence contentFingerprint — must be 64-char lowercase sha256 hex. */
  contentFingerprint: string;
  observedAt: string;
  method?: string;
  /**
   * Shared provenance sourceKind enum only. Never `filesystem_apache_tls`.
   */
  provenanceSourceKind?: Extract<
    EvidenceSourceKind,
    "automated_harness" | "operator_export" | "local_fixture" | "unknown"
  >;
};

/**
 * Build shared EvidenceProvenance for an apache-tls observation.
 * trustClass is always `locally_reproducible` for this vertical.
 * Honesty: observations remain PARSED_FROM_CONFIGURATION.
 */
export function bridgeApacheTlsSharedProvenance(
  input: ApacheTlsProvenanceBridgeInput,
): EvidenceProvenance {
  const digestHex = assertSha256Hex(input.contentFingerprint);
  const evidenceId = `eref:apache-tls:${input.observationId}`;
  const ref = createEvidenceReference({
    id: evidenceId,
    kind: APACHE_TLS_EVIDENCE_REF_KIND,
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
    producedBy: `apache-tls@${input.collectorVersion}`,
    method: input.method ?? "apache-httpd-ssl-config-parse",
  });
  if (provenanceImpliesCertification(provenance) !== false) {
    throw new Error(
      "apache-tls provenance bridge must not imply certification",
    );
  }
  if (provenance.evidence.trustClass !== "locally_reproducible") {
    throw new Error(
      "apache-tls provenance bridge forbids trustClass upgrades from config parse",
    );
  }
  if (provenance.sourceKind === ("filesystem_apache_tls" as string)) {
    throw new Error(
      "collection profile filesystem_apache_tls must not be written to EvidenceProvenance.sourceKind",
    );
  }
  return provenance;
}

/** Attach collectionSourceKind + sharedProvenance onto an apache-tls evidence row. */
export function withApacheTlsProvenanceOverlay(
  evidence: DiscoveryEvidence,
  observationId: string,
  options?: {
    provenanceSourceKind?: ApacheTlsProvenanceBridgeInput["provenanceSourceKind"];
  },
): DiscoveryEvidence {
  if (!evidence.contentFingerprint) {
    return {
      ...evidence,
      collectionSourceKind: APACHE_TLS_COLLECTION_SOURCE_KIND,
    };
  }
  const sharedProvenance = bridgeApacheTlsSharedProvenance({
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
    collectionSourceKind: APACHE_TLS_COLLECTION_SOURCE_KIND,
    sharedProvenance,
  };
}

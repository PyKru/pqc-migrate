/**
 * CRI-COLLECT-01 Phase 3 — certificates filesystem provenance bridge.
 *
 * Attaches optional shared-domain `EvidenceProvenance` onto Model B
 * `DiscoveryEvidence` (Option A). Does **not**:
 * - invent a second inventory SoT
 * - write collection profile labels into `EvidenceProvenance.sourceKind`
 * - upgrade trustClass beyond `locally_reproducible` from X.509 parse alone
 * - replace INV-CUST as the exposure CONFIRMED gate
 * - imply certification (`provenanceImpliesCertification` → false)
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

export const CERTIFICATES_COLLECTION_SOURCE_KIND = "filesystem_x509" as const;

export const CERTIFICATES_EVIDENCE_REF_KIND =
  "discovery-certificate-artifact" as const;

export type CertificatesProvenanceBridgeInput = {
  observationId: string;
  executionId: string;
  collectorVersion: string;
  sourceReference: string;
  /** Evidence contentFingerprint — must be 64-char lowercase sha256 hex. */
  contentFingerprint: string;
  observedAt: string;
  method?: string;
  /**
   * Shared provenance sourceKind enum only (`automated_harness` |
   * `operator_export` | …). Never `filesystem_x509`.
   */
  provenanceSourceKind?: Extract<
    EvidenceSourceKind,
    "automated_harness" | "operator_export" | "local_fixture" | "unknown"
  >;
};

/**
 * Build shared EvidenceProvenance for a certificates observation.
 * trustClass is always `locally_reproducible` for this vertical.
 */
export function bridgeCertificatesSharedProvenance(
  input: CertificatesProvenanceBridgeInput,
): EvidenceProvenance {
  const digestHex = assertSha256Hex(input.contentFingerprint);
  const evidenceId = `eref:certificates:${input.observationId}`;
  const ref = createEvidenceReference({
    id: evidenceId,
    kind: CERTIFICATES_EVIDENCE_REF_KIND,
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
    producedBy: `certificates@${input.collectorVersion}`,
    method: input.method ?? "x509-parse",
  });
  // Hard honesty lock — bridge never certifies.
  if (provenanceImpliesCertification(provenance) !== false) {
    throw new Error("certificates provenance bridge must not imply certification");
  }
  if (provenance.evidence.trustClass !== "locally_reproducible") {
    throw new Error(
      "certificates provenance bridge forbids trustClass upgrades from X.509 parse",
    );
  }
  if (provenance.sourceKind === ("filesystem_x509" as string)) {
    throw new Error(
      "collection profile filesystem_x509 must not be written to EvidenceProvenance.sourceKind",
    );
  }
  return provenance;
}

/** Attach collectionSourceKind + sharedProvenance onto an evidence row. */
export function withCertificatesProvenanceOverlay(
  evidence: DiscoveryEvidence,
  observationId: string,
  options?: {
    provenanceSourceKind?: CertificatesProvenanceBridgeInput["provenanceSourceKind"];
  },
): DiscoveryEvidence {
  if (!evidence.contentFingerprint) {
    return {
      ...evidence,
      collectionSourceKind: CERTIFICATES_COLLECTION_SOURCE_KIND,
    };
  }
  const sharedProvenance = bridgeCertificatesSharedProvenance({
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
    collectionSourceKind: CERTIFICATES_COLLECTION_SOURCE_KIND,
    sharedProvenance,
  };
}

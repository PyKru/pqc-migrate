/**
 * CRI-DISCOVERY-PKCS12-01 — PKCS#12 filesystem provenance bridge (Option A).
 *
 * Attaches optional shared-domain `EvidenceProvenance` onto Model B
 * `DiscoveryEvidence`. Does **not**:
 * - invent a second inventory SoT
 * - write collection profile labels into `EvidenceProvenance.sourceKind`
 * - upgrade trustClass beyond `locally_reproducible` from public certBag parse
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

export const PKCS12_COLLECTION_SOURCE_KIND = "filesystem_pkcs12" as const;

export const PKCS12_EVIDENCE_REF_KIND = "discovery-pkcs12-artifact" as const;

export type Pkcs12ProvenanceBridgeInput = {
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
   * `operator_export` | …). Never `filesystem_pkcs12`.
   */
  provenanceSourceKind?: Extract<
    EvidenceSourceKind,
    "automated_harness" | "operator_export" | "local_fixture" | "unknown"
  >;
};

/**
 * Build shared EvidenceProvenance for a PKCS#12 public-cert observation.
 * trustClass is always `locally_reproducible` for this vertical.
 */
export function bridgePkcs12SharedProvenance(
  input: Pkcs12ProvenanceBridgeInput,
): EvidenceProvenance {
  const digestHex = assertSha256Hex(input.contentFingerprint);
  const evidenceId = `eref:pkcs12:${input.observationId}`;
  const ref = createEvidenceReference({
    id: evidenceId,
    kind: PKCS12_EVIDENCE_REF_KIND,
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
    producedBy: `pkcs12@${input.collectorVersion}`,
    method: input.method ?? "pkcs12-cert-bag-parse",
  });
  if (provenanceImpliesCertification(provenance) !== false) {
    throw new Error("pkcs12 provenance bridge must not imply certification");
  }
  if (provenance.evidence.trustClass !== "locally_reproducible") {
    throw new Error(
      "pkcs12 provenance bridge forbids trustClass upgrades from certBag parse",
    );
  }
  if (provenance.sourceKind === ("filesystem_pkcs12" as string)) {
    throw new Error(
      "collection profile filesystem_pkcs12 must not be written to EvidenceProvenance.sourceKind",
    );
  }
  return provenance;
}

/** Attach collectionSourceKind + sharedProvenance onto an evidence row. */
export function withPkcs12ProvenanceOverlay(
  evidence: DiscoveryEvidence,
  observationId: string,
  options?: {
    provenanceSourceKind?: Pkcs12ProvenanceBridgeInput["provenanceSourceKind"];
  },
): DiscoveryEvidence {
  if (!evidence.contentFingerprint) {
    return {
      ...evidence,
      collectionSourceKind: PKCS12_COLLECTION_SOURCE_KIND,
    };
  }
  const sharedProvenance = bridgePkcs12SharedProvenance({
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
    collectionSourceKind: PKCS12_COLLECTION_SOURCE_KIND,
    sharedProvenance,
  };
}

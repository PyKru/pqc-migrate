/**
 * CRI-DISCOVERY-JWKS-01 — JWKS filesystem provenance bridge (Option A).
 *
 * Attaches optional shared-domain `EvidenceProvenance` onto Model B
 * `DiscoveryEvidence`. Does **not**:
 * - invent a second inventory SoT
 * - write collection profile labels into `EvidenceProvenance.sourceKind`
 * - upgrade trustClass beyond `locally_reproducible` from public JWK parse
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

export const JWKS_COLLECTION_SOURCE_KIND = "filesystem_jwks" as const;

export const JWKS_EVIDENCE_REF_KIND = "discovery-jwks-artifact" as const;

export type JwksProvenanceBridgeInput = {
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
   * `operator_export` | …). Never `filesystem_jwks`.
   */
  provenanceSourceKind?: Extract<
    EvidenceSourceKind,
    "automated_harness" | "operator_export" | "local_fixture" | "unknown"
  >;
};

/**
 * Build shared EvidenceProvenance for a JWKS public-JWK observation.
 * trustClass is always `locally_reproducible` for this vertical.
 */
export function bridgeJwksSharedProvenance(
  input: JwksProvenanceBridgeInput,
): EvidenceProvenance {
  const digestHex = assertSha256Hex(input.contentFingerprint);
  const evidenceId = `eref:jwks:${input.observationId}`;
  const ref = createEvidenceReference({
    id: evidenceId,
    kind: JWKS_EVIDENCE_REF_KIND,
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
    producedBy: `jwks@${input.collectorVersion}`,
    method: input.method ?? "jwks-public-parse",
  });
  if (provenanceImpliesCertification(provenance) !== false) {
    throw new Error("jwks provenance bridge must not imply certification");
  }
  if (provenance.evidence.trustClass !== "locally_reproducible") {
    throw new Error(
      "jwks provenance bridge forbids trustClass upgrades from public JWK parse",
    );
  }
  if (provenance.sourceKind === ("filesystem_jwks" as string)) {
    throw new Error(
      "collection profile filesystem_jwks must not be written to EvidenceProvenance.sourceKind",
    );
  }
  return provenance;
}

/** Attach collectionSourceKind + sharedProvenance onto an evidence row. */
export function withJwksProvenanceOverlay(
  evidence: DiscoveryEvidence,
  observationId: string,
  options?: {
    provenanceSourceKind?: JwksProvenanceBridgeInput["provenanceSourceKind"];
  },
): DiscoveryEvidence {
  if (!evidence.contentFingerprint) {
    return {
      ...evidence,
      collectionSourceKind: JWKS_COLLECTION_SOURCE_KIND,
    };
  }
  const sharedProvenance = bridgeJwksSharedProvenance({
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
    collectionSourceKind: JWKS_COLLECTION_SOURCE_KIND,
    sharedProvenance,
  };
}

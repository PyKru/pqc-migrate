/**
 * CRI-COLLECT-02 — SSH filesystem provenance bridge.
 *
 * Extends CRI-COLLECT-01 Option A overlay onto the existing `ssh` Model B
 * collector. Attaches optional shared-domain `EvidenceProvenance` onto
 * `DiscoveryEvidence`. Does **not**:
 * - invent a second inventory SoT
 * - write collection profile labels into `EvidenceProvenance.sourceKind`
 * - upgrade trustClass beyond `locally_reproducible` from SSH pub/config parse
 * - replace INV-CUST as the exposure CONFIRMED gate
 * - imply certification (`provenanceImpliesCertification` → false)
 * - collect private keys or secrets
 * - claim SoftHSM / hardware HSM
 * - change passive-network collectors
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

export const SSH_COLLECTION_SOURCE_KIND = "filesystem_ssh" as const;

export const SSH_EVIDENCE_REF_KIND = "discovery-ssh-artifact" as const;

export type SshProvenanceBridgeInput = {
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
   * `operator_export` | …). Never `filesystem_ssh`.
   */
  provenanceSourceKind?: Extract<
    EvidenceSourceKind,
    "automated_harness" | "operator_export" | "local_fixture" | "unknown"
  >;
};

/**
 * Build shared EvidenceProvenance for an SSH observation.
 * trustClass is always `locally_reproducible` for this vertical.
 * Honesty: SSH observations remain PARSED_FROM_CONFIGURATION (weaker than
 * certificates DIRECTLY_OBSERVED X.509) — provenance does not upgrade that.
 */
export function bridgeSshSharedProvenance(
  input: SshProvenanceBridgeInput,
): EvidenceProvenance {
  const digestHex = assertSha256Hex(input.contentFingerprint);
  const evidenceId = `eref:ssh:${input.observationId}`;
  const ref = createEvidenceReference({
    id: evidenceId,
    kind: SSH_EVIDENCE_REF_KIND,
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
    producedBy: `ssh@${input.collectorVersion}`,
    method: input.method ?? "ssh-public-key-parse",
  });
  if (provenanceImpliesCertification(provenance) !== false) {
    throw new Error("ssh provenance bridge must not imply certification");
  }
  if (provenance.evidence.trustClass !== "locally_reproducible") {
    throw new Error(
      "ssh provenance bridge forbids trustClass upgrades from SSH pub/config parse",
    );
  }
  if (provenance.sourceKind === ("filesystem_ssh" as string)) {
    throw new Error(
      "collection profile filesystem_ssh must not be written to EvidenceProvenance.sourceKind",
    );
  }
  return provenance;
}

/** Attach collectionSourceKind + sharedProvenance onto an SSH evidence row. */
export function withSshProvenanceOverlay(
  evidence: DiscoveryEvidence,
  observationId: string,
  options?: {
    provenanceSourceKind?: SshProvenanceBridgeInput["provenanceSourceKind"];
  },
): DiscoveryEvidence {
  if (!evidence.contentFingerprint) {
    return {
      ...evidence,
      collectionSourceKind: SSH_COLLECTION_SOURCE_KIND,
    };
  }
  const sharedProvenance = bridgeSshSharedProvenance({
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
    collectionSourceKind: SSH_COLLECTION_SOURCE_KIND,
    sharedProvenance,
  };
}

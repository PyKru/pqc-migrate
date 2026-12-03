/**
 * CRI-COLLECT-02 (SEC-REVIEW Stage 2) — Kubernetes TLS Secret filesystem
 * provenance bridge.
 *
 * Extends CRI-COLLECT-01 Option A overlay onto a new Model B collector
 * `kubernetes-tls`. Attaches optional shared-domain `EvidenceProvenance`
 * onto `DiscoveryEvidence`. Does **not**:
 * - invent a second inventory SoT
 * - write collection profile labels into `EvidenceProvenance.sourceKind`
 * - upgrade trustClass beyond `locally_reproducible`
 * - replace INV-CUST as the exposure CONFIRMED gate
 * - imply certification (`provenanceImpliesCertification` → false)
 * - collect private keys (`tls.key` / PEM private material)
 * - claim live Kubernetes API inventory (ADV-DISC-009) or SoftHSM/hardware
 * - change passive-network / SSH collectors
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

export const K8S_TLS_COLLECTION_SOURCE_KIND = "filesystem_k8s_tls" as const;

export const K8S_TLS_EVIDENCE_REF_KIND = "discovery-k8s-tls-secret-artifact" as const;

export type K8sTlsProvenanceBridgeInput = {
  observationId: string;
  executionId: string;
  collectorVersion: string;
  sourceReference: string;
  /** Evidence contentFingerprint — must be 64-char lowercase sha256 hex. */
  contentFingerprint: string;
  observedAt: string;
  method?: string;
  /**
   * Shared provenance sourceKind enum only. Never `filesystem_k8s_tls`.
   */
  provenanceSourceKind?: Extract<
    EvidenceSourceKind,
    "automated_harness" | "operator_export" | "local_fixture" | "unknown"
  >;
};

/**
 * Build shared EvidenceProvenance for a kubernetes-tls observation.
 * trustClass is always `locally_reproducible` for this vertical.
 * Honesty: observations remain PARSED_FROM_CONFIGURATION (Secret YAML
 * filesystem manifests — not live API, not stronger than certificates
 * DIRECTLY_OBSERVED .pem/.crt paths).
 */
export function bridgeK8sTlsSharedProvenance(
  input: K8sTlsProvenanceBridgeInput,
): EvidenceProvenance {
  const digestHex = assertSha256Hex(input.contentFingerprint);
  const evidenceId = `eref:kubernetes-tls:${input.observationId}`;
  const ref = createEvidenceReference({
    id: evidenceId,
    kind: K8S_TLS_EVIDENCE_REF_KIND,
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
    producedBy: `kubernetes-tls@${input.collectorVersion}`,
    method: input.method ?? "k8s-tls-secret-x509-parse",
  });
  if (provenanceImpliesCertification(provenance) !== false) {
    throw new Error("kubernetes-tls provenance bridge must not imply certification");
  }
  if (provenance.evidence.trustClass !== "locally_reproducible") {
    throw new Error(
      "kubernetes-tls provenance bridge forbids trustClass upgrades from Secret YAML parse",
    );
  }
  if (provenance.sourceKind === ("filesystem_k8s_tls" as string)) {
    throw new Error(
      "collection profile filesystem_k8s_tls must not be written to EvidenceProvenance.sourceKind",
    );
  }
  return provenance;
}

/** Attach collectionSourceKind + sharedProvenance onto a kubernetes-tls evidence row. */
export function withK8sTlsProvenanceOverlay(
  evidence: DiscoveryEvidence,
  observationId: string,
  options?: {
    provenanceSourceKind?: K8sTlsProvenanceBridgeInput["provenanceSourceKind"];
  },
): DiscoveryEvidence {
  if (!evidence.contentFingerprint) {
    return {
      ...evidence,
      collectionSourceKind: K8S_TLS_COLLECTION_SOURCE_KIND,
    };
  }
  const sharedProvenance = bridgeK8sTlsSharedProvenance({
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
    collectionSourceKind: K8S_TLS_COLLECTION_SOURCE_KIND,
    sharedProvenance,
  };
}

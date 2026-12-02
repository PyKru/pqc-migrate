/**
 * Shared evidence provenance helpers (CRI-TRANSFORM-01-B05).
 *
 * Captures how an evidence artifact was produced without rewriting historical
 * assurance verdicts or claiming external certification.
 */

import {
  type EvidenceReference,
  type EvidenceTrustClass,
  assertSha256Hex,
  createEvidenceReference,
} from "./references";

export const CRI_EVIDENCE_PROVENANCE_SCHEMA_VERSION =
  "cri-evidence-provenance-1.0.0" as const;

export type EvidenceSourceKind =
  | "local_fixture"
  | "operator_export"
  | "automated_harness"
  | "external_attestation"
  | "unknown";

export interface EvidenceProvenance {
  schemaVersion: typeof CRI_EVIDENCE_PROVENANCE_SCHEMA_VERSION;
  /** Stable provenance record id (not an assurance verdict id). */
  id: string;
  sourceKind: EvidenceSourceKind;
  /** ISO-8601 capture time when known. */
  capturedAt?: string;
  /** Tool / harness / process name — not a certification body claim. */
  producedBy?: string;
  /** Optional method note (e.g. "vitest gate", "interop:external"). */
  method?: string;
  /** Linked content pointer; trustClass must not be upgraded casually. */
  evidence: EvidenceReference;
}

export function createEvidenceProvenance(input: {
  id: string;
  sourceKind: EvidenceSourceKind;
  evidence: EvidenceReference;
  capturedAt?: string;
  producedBy?: string;
  method?: string;
}): EvidenceProvenance {
  const id = input.id.trim();
  if (!id) throw new Error("EvidenceProvenance.id is required");
  if (!input.evidence?.id) throw new Error("EvidenceProvenance.evidence is required");
  // Refuse silent trust upgrades via provenance wrapping.
  if (input.evidence.trustClass === "external_certified") {
    // Allowed only when sourceKind matches external attestation; still not a cert claim.
    if (input.sourceKind !== "external_attestation") {
      throw new Error(
        "external_certified evidence requires sourceKind external_attestation",
      );
    }
  }
  return {
    schemaVersion: CRI_EVIDENCE_PROVENANCE_SCHEMA_VERSION,
    id,
    sourceKind: input.sourceKind,
    capturedAt: input.capturedAt,
    producedBy: input.producedBy?.trim() || undefined,
    method: input.method?.trim() || undefined,
    evidence: input.evidence,
  };
}

export function createLocalHarnessProvenance(input: {
  id: string;
  evidenceId: string;
  digestHex: string;
  producedBy?: string;
  method?: string;
  trustClass?: Exclude<EvidenceTrustClass, "external_certified">;
  capturedAt?: string;
}): EvidenceProvenance {
  assertSha256Hex(input.digestHex);
  const evidence = createEvidenceReference({
    id: input.evidenceId,
    kind: "harness-artifact",
    digestHex: input.digestHex,
    trustClass: input.trustClass ?? "locally_reproducible",
  });
  return createEvidenceProvenance({
    id: input.id,
    sourceKind: "automated_harness",
    evidence,
    producedBy: input.producedBy,
    method: input.method,
    capturedAt: input.capturedAt,
  });
}

/** Provenance never implies a certification or regulatory approval outcome. */
export function provenanceImpliesCertification(
  _provenance: EvidenceProvenance,
): false {
  return false;
}

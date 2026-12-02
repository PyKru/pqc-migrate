/**
 * Shared evidence trust-classification helpers (CRI-TRANSFORM-01-B11).
 *
 * Rank / upgrade refusal for `EvidenceTrustClass`. Trust class is never a
 * certification claim. Capability consumers (e.g. core operation evidence)
 * must use these helpers when binding local artifacts to shared evidence refs.
 */

import type { EvidenceTrustClass } from "./references";
import type { EvidenceSourceKind } from "./provenance";

export const CRI_EVIDENCE_TRUST_CLASS_SCHEMA_VERSION =
  "cri-evidence-trust-class-1.0.0" as const;

/** Higher rank = stronger trust claim; upgrades require explicit refusal checks. */
export const EVIDENCE_TRUST_CLASS_RANK: Record<EvidenceTrustClass, number> = {
  unknown: 0,
  locally_reproducible: 1,
  operator_attested: 2,
  external_certified: 3,
};

export function compareTrustClass(
  a: EvidenceTrustClass,
  b: EvidenceTrustClass,
): number {
  return EVIDENCE_TRUST_CLASS_RANK[a] - EVIDENCE_TRUST_CLASS_RANK[b];
}

export function isTrustClassUpgrade(
  from: EvidenceTrustClass,
  to: EvidenceTrustClass,
): boolean {
  return compareTrustClass(to, from) > 0;
}

/**
 * Refuse silent trust-class upgrades. Downgrades and same-class are allowed.
 */
export function refuseTrustClassUpgrade(
  from: EvidenceTrustClass,
  to: EvidenceTrustClass,
): void {
  if (isTrustClassUpgrade(from, to)) {
    throw new Error(
      `Refusing evidence trust-class upgrade ${from} → ${to}. Re-attest with matching provenance instead of upgrading casually.`,
    );
  }
}

/** Trust classification never implies product / regulatory certification. */
export function trustClassImpliesCertification(
  _trustClass: EvidenceTrustClass,
): false {
  return false;
}

/**
 * `external_certified` is only compatible with `external_attestation` source kind.
 * Still does not claim certification — only structural compatibility.
 */
export function assertSourceKindAllowsTrustClass(
  sourceKind: EvidenceSourceKind,
  trustClass: EvidenceTrustClass,
): void {
  if (
    trustClass === "external_certified" &&
    sourceKind !== "external_attestation"
  ) {
    throw new Error(
      "external_certified evidence requires sourceKind external_attestation",
    );
  }
}

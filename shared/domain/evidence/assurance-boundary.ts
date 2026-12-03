/**
 * Canonical assurance boundary disclaimer (shared-domain SoT).
 *
 * CRI-TRANSFORM-01-B02: ownership lives under `shared/domain/evidence/`.
 * `core/interop/external/assurance-disclaimer.ts` re-exports this module for
 * backward-compatible imports. Do not weaken the disclaimer text.
 */

/** Exact required disclaimer text (single source of truth). */
export const ASSURANCE_BOUNDARY_DISCLAIMER =
  "This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.";

/** Short context that accompanies the disclaimer in structured reports. */
export const ASSURANCE_BOUNDARY_CONTEXT =
  "The evidence demonstrates that the recorded tests were executed and independently re-verified within the documented environment. It does not establish certification, regulatory approval, or an external organization's endorsement.";

export const ASSURANCE_BOUNDARY_FLAGS = {
  isThirdPartyCertification: false,
  isIndependentOrganizationalAttestation: false,
  isRegulatoryApproval: false,
  isFips1403ValidationProof: false,
  isLocallyReproducibleEvidence: true,
} as const;

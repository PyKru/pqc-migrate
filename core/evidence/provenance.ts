/**
 * Platform façade for shared evidence provenance (CRI-TRANSFORM-01-B05).
 * SoT: `shared/domain/evidence/provenance.ts`. Does not rewrite assurance verdicts.
 */
export {
  CRI_EVIDENCE_PROVENANCE_SCHEMA_VERSION,
  createEvidenceProvenance,
  createLocalHarnessProvenance,
  provenanceImpliesCertification,
} from "../../shared/domain/evidence/provenance";

export type {
  EvidenceProvenance,
  EvidenceSourceKind,
} from "../../shared/domain/evidence/provenance";

export {
  CRI_EVIDENCE_REF_SCHEMA_VERSION,
  createEvidenceReference,
} from "../../shared/domain/evidence/references";

export type { EvidenceReference, EvidenceTrustClass } from "../../shared/domain/evidence/references";

/** Trust-class helpers (CRI-TRANSFORM-01-B11). */
export {
  CRI_EVIDENCE_TRUST_CLASS_SCHEMA_VERSION,
  EVIDENCE_TRUST_CLASS_RANK,
  compareTrustClass,
  isTrustClassUpgrade,
  refuseTrustClassUpgrade,
  trustClassImpliesCertification,
  assertSourceKindAllowsTrustClass,
} from "./trust-class";

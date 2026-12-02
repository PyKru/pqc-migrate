/**
 * Platform façade for shared evidence trust-class helpers (CRI-TRANSFORM-01-B11).
 * SoT: `shared/domain/evidence/trust-class.ts`.
 */
export {
  CRI_EVIDENCE_TRUST_CLASS_SCHEMA_VERSION,
  EVIDENCE_TRUST_CLASS_RANK,
  compareTrustClass,
  isTrustClassUpgrade,
  refuseTrustClassUpgrade,
  trustClassImpliesCertification,
  assertSourceKindAllowsTrustClass,
} from "../../shared/domain/evidence/trust-class";

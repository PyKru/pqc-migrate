export {
  ASSURANCE_BOUNDARY_CONTEXT,
  ASSURANCE_BOUNDARY_DISCLAIMER,
  ASSURANCE_BOUNDARY_FLAGS,
} from "./assurance-boundary";

export {
  CRI_EVIDENCE_REF_SCHEMA_VERSION,
  assertSha256Hex,
  createEvidenceContentDigest,
  createEvidenceReference,
  isSha256Hex,
} from "./references";

export type {
  EvidenceContentDigest,
  EvidenceDigestAlgorithm,
  EvidenceReference,
  EvidenceTrustClass,
} from "./references";

export {
  CRI_EVIDENCE_PROVENANCE_SCHEMA_VERSION,
  createEvidenceProvenance,
  createLocalHarnessProvenance,
  provenanceImpliesCertification,
} from "./provenance";

export type {
  EvidenceProvenance,
  EvidenceSourceKind,
} from "./provenance";

export {
  CRI_EVIDENCE_TRUST_CLASS_SCHEMA_VERSION,
  EVIDENCE_TRUST_CLASS_RANK,
  compareTrustClass,
  isTrustClassUpgrade,
  refuseTrustClassUpgrade,
  trustClassImpliesCertification,
  assertSourceKindAllowsTrustClass,
} from "./trust-class";

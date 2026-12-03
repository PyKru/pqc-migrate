/**
 * Platform façade for shared standards registry (CRI-TRANSFORM-01-B06).
 * SoT: `shared/domain/standards/registry.ts`.
 * Full algorithm records remain in `./index.ts` until a later extraction.
 */
export {
  CRI_STANDARDS_REGISTRY_SCHEMA_VERSION,
  SHARED_STANDARDS_SEED,
  getStandardById,
  listPublishedStandards,
  mapAlgorithmStandardLabel,
  standardImpliesProductCertification,
} from "../../shared/domain/standards/registry";

export type {
  StandardAuthority,
  StandardPublicationStatus,
  StandardRef,
} from "../../shared/domain/standards/registry";

/**
 * Compatibility re-export — SoT lives under capabilities/discovery/.
 * CRI-DISCOVERY-JWKS-01 JWKS provenance bridge.
 */
export {
  JWKS_COLLECTION_SOURCE_KIND,
  JWKS_EVIDENCE_REF_KIND,
  bridgeJwksSharedProvenance,
  withJwksProvenanceOverlay,
} from "../capabilities/discovery/jwks-provenance";
export type { JwksProvenanceBridgeInput } from "../capabilities/discovery/jwks-provenance";

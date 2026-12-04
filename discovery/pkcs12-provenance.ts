/**
 * Compatibility re-export — SoT lives under capabilities/discovery/.
 * CRI-DISCOVERY-PKCS12-01 PKCS#12 provenance bridge.
 */
export {
  PKCS12_COLLECTION_SOURCE_KIND,
  PKCS12_EVIDENCE_REF_KIND,
  bridgePkcs12SharedProvenance,
  withPkcs12ProvenanceOverlay,
} from "../capabilities/discovery/pkcs12-provenance";
export type { Pkcs12ProvenanceBridgeInput } from "../capabilities/discovery/pkcs12-provenance";

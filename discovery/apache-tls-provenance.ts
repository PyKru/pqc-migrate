/**
 * Compatibility re-export — SoT lives under capabilities/discovery/.
 * CRI-DISCOVERY-APACHE-TLS-01 apache-tls provenance bridge.
 */
export {
  APACHE_TLS_COLLECTION_SOURCE_KIND,
  APACHE_TLS_EVIDENCE_REF_KIND,
  bridgeApacheTlsSharedProvenance,
  withApacheTlsProvenanceOverlay,
} from "../capabilities/discovery/apache-tls-provenance";
export type { ApacheTlsProvenanceBridgeInput } from "../capabilities/discovery/apache-tls-provenance";

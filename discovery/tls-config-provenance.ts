/**
 * Compatibility re-export — SoT lives under capabilities/discovery/.
 * CRI-COLLECT-03 tls-config provenance bridge.
 */
export {
  TLS_CONFIG_COLLECTION_SOURCE_KIND,
  TLS_CONFIG_EVIDENCE_REF_KIND,
  bridgeTlsConfigSharedProvenance,
  withTlsConfigProvenanceOverlay,
} from "../capabilities/discovery/tls-config-provenance";
export type { TlsConfigProvenanceBridgeInput } from "../capabilities/discovery/tls-config-provenance";

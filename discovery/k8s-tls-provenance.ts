/**
 * Compatibility re-export — SoT lives under capabilities/discovery/.
 * CRI-COLLECT-02 Kubernetes TLS Secret provenance bridge.
 */
export {
  K8S_TLS_COLLECTION_SOURCE_KIND,
  K8S_TLS_EVIDENCE_REF_KIND,
  bridgeK8sTlsSharedProvenance,
  withK8sTlsProvenanceOverlay,
} from "../capabilities/discovery/k8s-tls-provenance";
export type { K8sTlsProvenanceBridgeInput } from "../capabilities/discovery/k8s-tls-provenance";

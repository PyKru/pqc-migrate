/**
 * Compatibility re-export — SoT lives under capabilities/discovery/.
 * CRI-COLLECT-01 Phase 3 certificates provenance bridge.
 */
export {
  CERTIFICATES_COLLECTION_SOURCE_KIND,
  CERTIFICATES_EVIDENCE_REF_KIND,
  bridgeCertificatesSharedProvenance,
  withCertificatesProvenanceOverlay,
} from "../capabilities/discovery/certificates-provenance";
export type { CertificatesProvenanceBridgeInput } from "../capabilities/discovery/certificates-provenance";

/**
 * Compatibility re-export — SoT lives under capabilities/discovery/.
 * CRI-COLLECT-02 SSH provenance bridge.
 */
export {
  SSH_COLLECTION_SOURCE_KIND,
  SSH_EVIDENCE_REF_KIND,
  bridgeSshSharedProvenance,
  withSshProvenanceOverlay,
} from "../capabilities/discovery/ssh-provenance";
export type { SshProvenanceBridgeInput } from "../capabilities/discovery/ssh-provenance";

/**
 * Compatibility re-export (CRI-TRANSFORM-01-B71).
 *
 * SoT moved to `capabilities/assurance/evidence-broker/store.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export {
  EvidenceObjectStore,
  sha256Hex,
} from "../../capabilities/assurance/evidence-broker/store";

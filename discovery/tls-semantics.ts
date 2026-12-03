/**
 * Compatibility re-export (CRI-TRANSFORM-01-B38).
 *
 * SoT moved to `capabilities/discovery/tls-semantics.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export type {
  ActiveTlsSemanticsInput,
  ActiveTlsSemantics,
} from "../capabilities/discovery/tls-semantics";
export { deriveActiveTlsSemantics } from "../capabilities/discovery/tls-semantics";

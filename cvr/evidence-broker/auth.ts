/**
 * Compatibility re-export (CRI-TRANSFORM-01-B71).
 *
 * SoT moved to `capabilities/assurance/evidence-broker/auth.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export {
  signBrokerRequest,
  verifyBrokerRequest,
} from "../../capabilities/assurance/evidence-broker/auth";

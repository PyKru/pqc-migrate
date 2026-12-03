/**
 * Compatibility re-export (CRI-TRANSFORM-01-B72).
 *
 * SoT moved to `capabilities/assurance/identity/oidc.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export {
  OidcRelyingParty,
  createPkcePair,
  identityKey,
} from "../../capabilities/assurance/identity/oidc";

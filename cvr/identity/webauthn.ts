/**
 * Compatibility re-export (CRI-TRANSFORM-01-B72).
 *
 * SoT moved to `capabilities/assurance/identity/webauthn.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export {
  WebAuthnService,
  randomCredentialId,
} from "../../capabilities/assurance/identity/webauthn";

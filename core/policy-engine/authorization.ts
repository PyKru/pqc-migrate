/**
 * Platform façade for shared authorization decisions (CRI-TRANSFORM-01-B07).
 * SoT: `shared/domain/policy/authorization.ts`.
 * Full phase/downgrade policy remains in `./index.ts`.
 */
export {
  CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION,
  createAuthorizationDecision,
  requireExplicitAuthorization,
  toLegacyAuthorizationGate,
  authorizationImpliesProductionCutover,
} from "../../shared/domain/policy/authorization";

export type {
  AuthorizationDecision,
  AuthorizationScope,
} from "../../shared/domain/policy/authorization";

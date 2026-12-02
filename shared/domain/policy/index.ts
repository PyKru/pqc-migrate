export {
  CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION,
  createAuthorizationDecision,
  requireExplicitAuthorization,
  toLegacyAuthorizationGate,
  authorizationImpliesProductionCutover,
} from "./authorization";

export type { AuthorizationDecision, AuthorizationScope } from "./authorization";

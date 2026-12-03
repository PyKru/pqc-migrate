/**
 * Shared authorization decision contract (CRI-TRANSFORM-01-B07).
 *
 * Captures explicit operator/policy gates for sensitive actions.
 * Does not authorize production cryptographic migration, automatic key
 * rotation, or historical verdict rewrites by itself. Full policy engine
 * (phases, downgrade enforcement, packs) remains in `core/policy-engine`.
 */

export const CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION =
  "cri-authorization-decision-1.0.0" as const;

export type AuthorizationScope =
  | "local_dev"
  | "operator_approval"
  | "policy_gate"
  | "unknown";

export interface AuthorizationDecision {
  schemaVersion: typeof CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION;
  /** Action identifier, e.g. `mutate-production-crypto-state`. */
  action: string;
  authorized: boolean;
  scope: AuthorizationScope;
  actor?: string;
  reason?: string;
  decidedAt?: string;
}

export function createAuthorizationDecision(input: {
  action: string;
  authorized: boolean;
  scope?: AuthorizationScope;
  actor?: string;
  reason?: string;
  decidedAt?: string;
}): AuthorizationDecision {
  const action = input.action.trim();
  if (!action) {
    throw new Error("AuthorizationDecision.action is required");
  }
  return {
    schemaVersion: CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION,
    action,
    authorized: input.authorized,
    scope: input.scope ?? "unknown",
    ...(input.actor !== undefined ? { actor: input.actor } : {}),
    ...(input.reason !== undefined ? { reason: input.reason } : {}),
    ...(input.decidedAt !== undefined ? { decidedAt: input.decidedAt } : {}),
  };
}

/**
 * Hard gate: refuses unauthorized decisions. Does not imply a production
 * cutover even when authorized — callers must still respect hold policy.
 */
export function requireExplicitAuthorization(
  decision: AuthorizationDecision,
): asserts decision is AuthorizationDecision & { authorized: true } {
  if (!decision.authorized) {
    throw new Error(
      `Authorization required for "${decision.action}". Pass explicit approval before mutating production crypto state.`,
    );
  }
}

/** Bridge to the legacy policy-engine gate shape (no schemaVersion). */
export function toLegacyAuthorizationGate(decision: AuthorizationDecision): {
  action: string;
  authorized: boolean;
  actor?: string;
  reason?: string;
} {
  return {
    action: decision.action,
    authorized: decision.authorized,
    ...(decision.actor !== undefined ? { actor: decision.actor } : {}),
    ...(decision.reason !== undefined ? { reason: decision.reason } : {}),
  };
}

/**
 * An authorized decision never implies production cutover, automatic key
 * rotation, or hold reopen by itself.
 */
export function authorizationImpliesProductionCutover(
  _decision: AuthorizationDecision,
): false {
  return false;
}

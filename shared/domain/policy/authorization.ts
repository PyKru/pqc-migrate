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

/**
 * Exact token for programmatic mutate gates (mirrors CLI `--authorize YES`
 * and RI-feed exact-YES doctrine). Soft strings (`yes`/`true`/`1`) never
 * authorize.
 */
export const AUTHORIZE_MUTATE_TOKEN = "YES" as const;

/**
 * Resolve a mutate AuthorizationDecision from boolean and/or exact-token.
 * When `authorizeToken` is present, only the exact token `"YES"` authorizes;
 * soft tokens force unauthorized. Boolean `authorize` applies when token is
 * omitted. Authorized never implies production cutover.
 */
export function resolveMutateAuthorization(input: {
  action: string;
  authorize?: boolean;
  authorizeToken?: string;
  actor?: string;
  reason?: string;
  scope?: AuthorizationScope;
}): AuthorizationDecision {
  let authorized = input.authorize === true;
  if (input.authorizeToken !== undefined) {
    authorized = input.authorizeToken === AUTHORIZE_MUTATE_TOKEN;
  }
  return createAuthorizationDecision({
    action: input.action,
    authorized,
    scope: input.scope ?? "operator_approval",
    ...(input.actor !== undefined ? { actor: input.actor } : {}),
    ...(input.reason !== undefined ? { reason: input.reason } : {}),
  });
}

/**
 * Hard gate for non-dry-run mutate paths. Builds a Decision, refuses soft
 * tokens / unauthorized, and reasserts authorized≠production cutover.
 */
export function requireMutateAuthorization(input: {
  action: string;
  authorize?: boolean;
  authorizeToken?: string;
  actor?: string;
  reason?: string;
  scope?: AuthorizationScope;
}): AuthorizationDecision & { authorized: true } {
  const decision = resolveMutateAuthorization(input);
  requireExplicitAuthorization(decision);
  if (authorizationImpliesProductionCutover(decision) !== false) {
    throw new Error(
      `AuthorizationDecision for "${decision.action}" must never imply production cutover.`,
    );
  }
  return decision;
}

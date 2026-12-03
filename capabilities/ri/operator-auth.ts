/**
 * CRI-RI operator authorization boundaries — SoT after CRI-TRANSFORM-01-B20 leaf extract.
 *
 * Extracted from `cri/operator-auth.ts` (compatibility re-export retained at old path).
 * Reconcile operators may inspect/run reconciliation; they may not mutate research
 * claims, historical verdicts, or reconciliation history.
 * Does not expand CRI-01/02 assurance claims; does not reopen holds.
 */

import { CriDomainError } from "./errors";

export type CriOperatorRole =
  | "reconcile_operator"
  | "research_reviewer"
  | "unauthenticated";

export interface CriAuthContext {
  role: CriOperatorRole;
  actorId?: string;
  /**
   * Required for research_reviewer mutating operations.
   * Must equal AUTHORIZE_RESEARCH_MUTATION.
   */
  authorize?: string;
}

export const AUTHORIZE_RESEARCH_MUTATION = "YES_RESEARCH_MUTATION" as const;

export function actorLabel(auth?: CriAuthContext): string {
  if (!auth || auth.role === "unauthenticated") {
    return auth?.actorId ? `unauthenticated:${auth.actorId}` : "unauthenticated";
  }
  const id = auth.actorId?.trim() || "anonymous";
  return `${auth.role}:${id}`;
}

export function requireReconcileOperator(auth?: CriAuthContext): void {
  const role = auth?.role ?? "unauthenticated";
  if (role !== "reconcile_operator" && role !== "research_reviewer") {
    throw new CriDomainError(
      "AUTHORIZATION_DENIED",
      "reconciliation requires reconcile_operator or research_reviewer role",
      { role },
    );
  }
}

export function requireResearchReviewer(auth?: CriAuthContext): void {
  const role = auth?.role ?? "unauthenticated";
  if (role !== "research_reviewer") {
    throw new CriDomainError(
      "AUTHORIZATION_DENIED",
      "claim/verdict mutation requires research_reviewer role",
      { role },
    );
  }
  if (auth?.authorize !== AUTHORIZE_RESEARCH_MUTATION) {
    throw new CriDomainError(
      "AUTHORIZATION_DENIED",
      `research mutation requires --authorize ${AUTHORIZE_RESEARCH_MUTATION}`,
      { role },
    );
  }
}

/** Reconcile operators cannot rewrite protected reconciliation history. */
export function requireHistoryRewriteAuthority(auth?: CriAuthContext): void {
  requireResearchReviewer(auth);
  throw new CriDomainError(
    "AUTHORIZATION_DENIED",
    "reconciliation history is append-only; silent rewrite refused for all roles",
    { role: auth?.role },
  );
}

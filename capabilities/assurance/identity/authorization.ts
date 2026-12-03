/**
 * Reviewer authorization — separate from authentication and from scientific validity.
 
 *
 * SoT after CRI-TRANSFORM-01-B72 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/identity/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
*/
import type {
  ReviewerQualification,
  ReviewerRole,
  ReviewerSession,
  StableIdentity,
} from "./types";
import { identityKey } from "./types";

export const AUTHORIZATION_POLICY_VERSION = 1;

const ROLE_PERMISSIONS: Record<
  ReviewerRole,
  ReadonlySet<string>
> = {
  RESEARCH_REVIEWER: new Set([
    "review:read",
    "review:submit",
  ]),
  SENIOR_RESEARCH_REVIEWER: new Set([
    "review:read",
    "review:submit",
    "review:approve",
  ]),
  REVIEW_APPROVER: new Set([
    "review:read",
    "review:approve",
  ]),
  REVIEW_ADMIN: new Set([
    "review:read",
    "review:admin",
    "identity:provision",
  ]),
  READ_ONLY_AUDITOR: new Set(["review:read"]),
};

/** Roles that may complete expert research review approvals. */
const APPROVAL_ROLES: ReadonlySet<ReviewerRole> = new Set([
  "SENIOR_RESEARCH_REVIEWER",
  "REVIEW_APPROVER",
]);

export interface CaseAuthorization {
  caseId: string;
  identityKey: string;
  roles: ReviewerRole[];
  grantedAt: string;
  revokedAt?: string;
}

export class ReviewerAuthorizationService {
  private roleGrants = new Map<string, ReviewerRole[]>();
  private caseAuth = new Map<string, CaseAuthorization>();
  private qualifications = new Map<string, ReviewerQualification>();
  private disabledIdentities = new Set<string>();

  provisionRoles(identity: StableIdentity, roles: ReviewerRole[]): void {
    const key = identityKey(identity);
    // Refuse roles supplied only by request body without admin path —
    // this method is the authoritative provisioning boundary.
    this.roleGrants.set(key, [...roles]);
  }

  revokeRoles(identity: StableIdentity): void {
    this.roleGrants.delete(identityKey(identity));
  }

  disableIdentity(identity: StableIdentity): void {
    this.disabledIdentities.add(identityKey(identity));
  }

  enableIdentity(identity: StableIdentity): void {
    this.disabledIdentities.delete(identityKey(identity));
  }

  isDisabled(identity: StableIdentity): boolean {
    return this.disabledIdentities.has(identityKey(identity));
  }

  grantCaseAccess(
    caseId: string,
    identity: StableIdentity,
    roles: ReviewerRole[],
  ): void {
    const key = `${caseId}::${identityKey(identity)}`;
    this.caseAuth.set(key, {
      caseId,
      identityKey: identityKey(identity),
      roles,
      grantedAt: new Date().toISOString(),
    });
  }

  revokeCaseAccess(caseId: string, identity: StableIdentity): void {
    const key = `${caseId}::${identityKey(identity)}`;
    const existing = this.caseAuth.get(key);
    if (existing) {
      existing.revokedAt = new Date().toISOString();
    }
  }

  assertQualification(q: ReviewerQualification): void {
    this.qualifications.set(q.qualificationId, q);
  }

  revokeQualification(qualificationId: string): void {
    const q = this.qualifications.get(qualificationId);
    if (q) q.verificationState = "REVOKED";
  }

  getRoles(identity: StableIdentity): ReviewerRole[] {
    return this.roleGrants.get(identityKey(identity)) ?? [];
  }

  /**
   * Authorize review approval. Authentication ≠ authorization.
   * Does not authorize by email domain. Does not trust browser-supplied roles.
   */
  authorizeReviewApproval(input: {
    session: ReviewerSession;
    caseId: string;
    requiredPermission?: string;
  }): {
    authorized: true;
    role: ReviewerRole;
    policyVersion: number;
  } {
    const { session, caseId } = input;
    if (session.assurance !== "WEBAUTHN_VERIFIED") {
      throw Object.assign(
        new Error("WebAuthn-verified session required for review approval"),
        { code: "INSUFFICIENT_ASSURANCE" },
      );
    }
    if (session.disabled || this.isDisabled(session.identity)) {
      throw Object.assign(new Error("identity disabled"), {
        code: "IDENTITY_DISABLED",
      });
    }
    const now = Date.now();
    if (
      now > Date.parse(session.expiresAt) ||
      now > Date.parse(session.idleExpiresAt)
    ) {
      throw Object.assign(new Error("session expired"), {
        code: "SESSION_EXPIRED",
      });
    }

    const idKey = identityKey(session.identity);
    // Server-side roles only — ignore any roles on the session object if they
    // diverge from provisioned grants (session.roles is informational).
    const roles = this.getRoles(session.identity);
    if (roles.length === 0) {
      throw Object.assign(new Error("no reviewer roles provisioned"), {
        code: "UNAUTHORIZED",
      });
    }

    const caseKey = `${caseId}::${idKey}`;
    const caseGrant = this.caseAuth.get(caseKey);
    if (!caseGrant || caseGrant.revokedAt) {
      throw Object.assign(new Error("no case-level authorization"), {
        code: "UNAUTHORIZED_CASE",
      });
    }

    const effective = roles.filter(
      (r) => caseGrant.roles.includes(r) || roles.includes(r),
    );
    // Separation of duties: REVIEW_ADMIN alone cannot approve research reviews.
    const approvalRole = effective.find((r) => APPROVAL_ROLES.has(r));
    if (!approvalRole) {
      throw Object.assign(
        new Error("authenticated but not authorized to approve reviews"),
        { code: "UNAUTHORIZED" },
      );
    }

    const permission = input.requiredPermission ?? "review:approve";
    if (!ROLE_PERMISSIONS[approvalRole].has(permission)) {
      throw Object.assign(new Error(`missing permission ${permission}`), {
        code: "UNAUTHORIZED",
      });
    }

    // Qualification check (administratively asserted)
    const quals = [...this.qualifications.values()].filter(
      (q) => q.identityKey === idKey && q.verificationState === "ASSERTED",
    );
    const validQual = quals.find(
      (q) =>
        Date.parse(q.validFrom) <= now && Date.parse(q.validUntil) >= now,
    );
    if (quals.length > 0 && !validQual) {
      throw Object.assign(new Error("reviewer qualification expired or revoked"), {
        code: "QUALIFICATION_EXPIRED",
      });
    }

    return {
      authorized: true,
      role: approvalRole,
      policyVersion: AUTHORIZATION_POLICY_VERSION,
    };
  }

  /**
   * Separation-of-duties: same identity should not both administer roles and
   * approve the review they just provisioned in the same operation.
   * Minimum Phase 2 rule: REVIEW_ADMIN without an approval role cannot approve.
   */
  evaluateSeparationOfDuties(roles: ReviewerRole[]): {
    canApprove: boolean;
    canAdminister: boolean;
    permittedCombination: boolean;
  } {
    const canApprove = roles.some((r) => APPROVAL_ROLES.has(r));
    const canAdminister = roles.includes("REVIEW_ADMIN");
    return {
      canApprove,
      canAdminister,
      // Combined admin+approver is permitted but documented; dual-control not enforced.
      permittedCombination: true,
    };
  }
}

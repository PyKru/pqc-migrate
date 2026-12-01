# Reviewer Authorization

## Principle

Authentication ≠ authorization ≠ qualification ≠ scientific truth.

## Roles

| Role | Permissions |
|---|---|
| RESEARCH_REVIEWER | review:read, review:submit |
| SENIOR_RESEARCH_REVIEWER | + review:approve |
| REVIEW_APPROVER | review:read, review:approve |
| REVIEW_ADMIN | review:admin, identity:provision (not approve alone) |
| READ_ONLY_AUDITOR | review:read |

## Authorization checks

Before approval:

1. Session assurance = `WEBAUTHN_VERIFIED`
2. Session not expired; identity not disabled
3. Server-side provisioned roles (browser/session role lists ignored for authority)
4. Case-level grant present and not revoked
5. Role includes `review:approve`
6. If qualifications exist for identity, one must be currently valid and not revoked

## Qualification

Administratively asserted (`administrativelyAsserted: true`). Fields: specialty, issuing authority, validity window, verification state. **Not** independent certification.

## Separation of duties

- `REVIEW_ADMIN` without an approval role **cannot** approve.
- Combined admin+approver is permitted but documented; dual-control not enforced in Phase 2.
- Same person ingesting and approving is not blocked by code; operators should apply process controls.

## Revocation propagation

- `revokeRoles` / `revokeCaseAccess` / `disableIdentity` take effect on next authorization check.
- Prior signed attestations may still verify mathematically; current authorization for new approvals is denied.
- Currency after identity disable: verification can return `REVOKED_IDENTITY` when `identityDisabled` is supplied.

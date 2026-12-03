---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-MIGRATION-02 — Multifile relationship contract

Implemented in `migration/assurance/multifile-relationship.ts`.

## Purpose

Record **cross-file relationships with digests + evidence refs** for lab fixtures, and verify them fail-closed. Distinct from durable-commit (store multi-file durability).

## Evidence shape

`MultifileRelationshipEvidence`:

- `kind`: `migration-assurance-multifile-relationship`
- `members[]`: `memberId`, `relativePath`, `contentSha256`, optional `role`
- `relationKind`: `depends-on` | `protects` | `co-migrates` | `terminates` | `stores`
- `subjectBindingFingerprint` links to authorizing lab subject binding
- `synthetic: true` **required**
- Honesty fields always `false`: recommendation≠approval, plan≠execution, approval≠verified, discovered≠verified, complete≠prod cutover

## Verify rules

1. All recorded members must have verifying bytes.
2. Live sha256 must match recorded `contentSha256`.
3. Incomplete sets → fail closed (never verified).
4. Non-synthetic / flipped honesty flags → fail closed.
5. Optional wire into `verifyAssuranceStore` via `relationship.json` + `multifileMemberBytesById` / `requireMultifileRelationship`.

## Lab fixtures

`examples/migration-demo-app` (`keys/api.crt` + `tls/nginx.conf` + `apps/payment-api.properties`) as a `co-migrates` set.

## Non-goals

Production migration · auto-replace · full FS TX / power-loss certification · collapsing CVR↔assurance lifecycles · dual-inventory merge · Phase 6.

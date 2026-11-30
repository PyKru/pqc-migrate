# Research ingestion and claim-scope review

## Pipeline

`intelligence/ingest.ts` → authenticity tagging → `normalize.ts` (claims, relationships, optional `inventoryProperty`) → knowledge registry (`prim-*`, `ps-*`).

## Distinctions enforced in code (sampled)

| Dimension | Behavior |
|-----------|----------|
| Parameter-set scope | Mismatch → `NOT_APPLICABLE` match → `NOT_AFFECTED_BY_THIS_FINDING` (E2E-12 PASS) |
| Asymptotic undemonstrated math | `REQUIRES_EXPERT_REVIEW` via `needsExpertReview` |
| Retracted findings | Exposure forced to `NOT_AFFECTED_BY_THIS_FINDING` (E2E-25 PASS) |
| Disputed / unassessed | `UNKNOWN` (E2E-15 PASS) |
| Authenticity vs validity | Source authenticity fields exist; scientific validity is not auto-proven by allowlisting |

## Gaps

- Conflicting *established* findings (two SOURCE_VERIFIED opposite claims) are not automatically clustered into a single conflict object; each may produce separate exposures.  
- Secondary sensational sources can still be ingested if fixtures mark them allowlisted — operator process matters.  
- Implementation-target matching is weaker than parameter-set matching (E2E-13 PARTIAL): package metadata binding is limited.

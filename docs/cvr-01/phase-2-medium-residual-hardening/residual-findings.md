# Original Medium Residuals (from 8013b86 review)

| ID | Residual | Reproduction |
|---|---|---|
| R-IRRE-01 | Passive `getCase` after substitution leaves `stale=false` | Confirmed: metadata load does not revalidate |
| R-IRRE-02 | Raw COMPLETED / `isExpertReviewCurrent` digest gap | Confirmed pre-fix: helper ignored live digest |
| R-IRRE-03 | Verification-to-consumption TOCTOU | Confirmed: sequential re-open of path |
| R-IRRE-04 | Unauthenticated attestation | Confirmed: local attestation only |

Historical review packs preserved; not rewritten.

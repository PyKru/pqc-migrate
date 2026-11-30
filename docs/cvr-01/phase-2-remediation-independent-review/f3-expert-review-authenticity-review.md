# F3 — Expert Review Authenticity Review

**Independently closed:** Yes (service/API boundary)  
**Residual:** Medium — privileged store + digest binding in helper

| Probe | Result |
|---|---|
| F3-R1 create/status/transition forge | PASS |
| F3-R1 store.save COMPLETED without record | field accepted; `isExpertReviewCurrent=false` |
| F3-R3 empty / fake authenticated | PASS |
| F3-R5 sub after complete | scope blocked; helper still `current=true` until retraction/integrity elsewhere |

## Residual finding R-IRRE-02 (Medium)

1. Privileged `store.save` can persist `expertReviewState=COMPLETED` without a review record. Authoritative helper `isExpertReviewCurrent` rejects it — **consumers must not trust the raw field.**
2. `isExpertReviewCurrent` does **not** re-hash the artifact digest. After substitution it may still report `current=true` while `assessTechnicalScope` / integrity gate fail closed. Pair review-current checks with integrity revalidation.

## Identity

Only `local-unauthenticated-attestation` is accepted. No IdP — reviewer identity is attributable attestation, **not** authenticated. Documented limitation (not a High reopen of status-forgery).

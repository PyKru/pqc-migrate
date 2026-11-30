# getCase Integrity Contract (M1)

| API | Contract |
|---|---|
| `CvrCaseService.getCase` | **METADATA_ONLY** — loads persisted aggregate. Does **not** verify artifacts. Success ≠ evidence trusted. |
| `inspectCaseEvidenceAuthority` | **INTEGRITY_CHECKED view** — read-only. Returns per-disclosure integrity (`INTACT`/`SUBSTITUTED`/…) and per-assessment `authoritative` flags. Never reports substituted evidence as trusted. Does not mutate store. |
| `revalidateAndPersistEvidenceStaleness` | Explicit mutation — persists `stale=true` where integrity fails. |

Derived conclusions after substitution are `authoritative: false` in the inspection view even if persisted `stale` is still false until revalidate.

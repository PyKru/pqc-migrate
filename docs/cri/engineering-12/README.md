# CRI-ENGINEERING-12 — Claim Mutation Invalidation & Impact Reassessment

| Field | Value |
|---|---|
| Assignment | `CRI-ENG-12` / `CRI-ENGINEERING-12` |
| Baseline | `90f4216` (ENG-11 reviewed tip) |
| Closes (pending IR) | ENG-11 **M-IMPACT-01** |
| Schema | **`cri-srm-1.5.0`** |
| Parent | CRI-01 / CRI-02 |
| Status | **`CRI_IMPACT_MUTATION_INVALIDATION_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW`** |
| Boundaries | CRI-00 unchanged · Phase 3 unauthorized · ENG-11 reports untouched |

## Problem (M-IMPACT-01)

Out-of-band claim parameter/dimension edits could leave **ACTIVE `CONFIRMED_APPLICABILITY`** impact records bound to superseded scientific content.

## Remediation

1. **Decision-content digest** — `claimDecisionContentDigest()` over algorithm/problem family, parameterSetIds, attackModelId, and nested dimension semantics (excludes title/summary).
2. **Authoritative mutation API** — `correctClaimContent()` bumps `contentVersion`, updates digest, append-only `claim_content_correction`, invalidates dependent ACTIVE applicability + impact for **that claim only**.
3. **Presentation-only edits** — title/summary changes do **not** invalidate.
4. **Binding** — each `AssetImpactRecord` / run stores `claimContentDigest` + `claimContentVersion` at assessment time.
5. **Fail-closed reconcile** — `reconcileStaleImpactAgainstClaims()` INVALIDATEs ACTIVE rows whose bound digest ≠ live claim digest (including pre-1.5.0 unbound rows).
6. **Assessment gates** — refuse activation if claim content changes mid-assessment or a newer ACTIVE run already binds a higher contentVersion; never reactivate INVALIDATED rows.
7. **Explicit reassessment** — `reassessResearchToAssetImpact()` consumes current digests/evidence; cannot revive historical CONFIRMED.

## M-IMPACT-01 before / after

| Mode | Behavior |
|---|---|
| **Before (reproduced)** | Out-of-band `parameterSetIds` mutate leaves impact `ACTIVE` until reconcile |
| **After (API)** | `correctClaimContent` → immediate `INVALIDATED`; historical outcome retained |
| **After (reconcile)** | Stale ACTIVE → `INVALIDATED` fail-closed |

## CLI

```bash
npx tsx cli/pqc-migrate.ts cri correct-claim --store <dir> --claim <id> --rationale "…" --parameter-set srm-ps-mlkem-768-v1
npx tsx cli/pqc-migrate.ts cri reassess-impact --store <dir> --inventory tests/fixtures/cri/multi-asset-inventory.json --claim <id>
npx tsx cli/pqc-migrate.ts cri reconcile-impact --store <dir>
```

## Tests

- `tests/unit/cri/eng12-claim-mutation.test.ts` — adversarial matrix (mutation, metadata, isolation, race, replay, determinism, reassessment, fail-closed)
- Full `npm run test:cri` + `npm run test:cvr:all`

## FP / FN (mutation layer)

| Risk | Control |
|---|---|
| Soft FP (unnecessary invalidate on title edit) | Presentation excluded from digest |
| Hard FP (CONFIRMED stays ACTIVE after decision edit) | correctClaimContent + reconcile + persist gates |
| Soft FN (over-invalidate other claims) | Claim-scoped invalidation |
| Hard FN (miss nested dimension edit) | Full nested decision canonicalization |

## Non-claims

Does **not** self-certify closure of M-IMPACT-01. ENG-11 verdict/report unchanged. No CRI-00 / Phase 3 / assurance-verdict edits. No production vuln declaration.

## Handoff

See [`handoff-eng13.md`](./handoff-eng13.md) for independent ENG-13 review.

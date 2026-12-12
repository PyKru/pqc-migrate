# CRI-CLOUD-KMS-HONESTY-01 — R10 cloud-kms mock≠live honesty

| Field | Value |
|---|---|
| Mission | Lock cloud-kms mock / LocalStack / FIPS honesty on custody, track status, soak, and CLI |
| CLI | `npm run pqc -- kms status` |
| Test | `npm run test:cloud-kms-honesty` |

## Non-claims

`cloud-kms-mock` ≠ live vendor custody · fixture-mock soak ≠ GATE `0.2.0-cloud` promotion · LocalStack ≠ customer AWS compliance · AWS/LocalStack wrap ≠ whole-product FIPS 140-3 · SoftHSM remains a software PKCS#11 fixture · no auto prod cert/key replace.

## Locks

- `assertCloudKmsHonesty` rejects `live:true` / `promotionEligible:true` on mock/fixture-mock
- Rejects `liveServiceVerified:true` on **all** surfaces (mock, LocalStack, aws/live) until an evidenced LIVE-SERVICE-VERIFIED path exists
- Rejects `gatePromoted:true` and `wholeProductFips1403Claimed:true`
- Per-note invent checks so shared honesty banners cannot mask co-present LIVE/FIPS/GATE invent
- Honest claim-local `≠` / `!=` / `not … claim` negations are recognized (Unicode `≠` is not word-bounded); distant `not`/`never`/`do not` elsewhere in the same note cannot mask invent
- IR invent slips rejected: `LocalStack is prod AWS`, `FIPS 140-3 whole-product certified`, `GATE 0.2.0-cloud promoted`, plus distant-negation masks such as `LIVE-SERVICE-VERIFIED (not a typo)`

## Hygiene (`CRI-R10-CUSTODY-ASSERT-HYGIENE-01`)

- **L-CLOUD-KMS-ASSERT-SOFT-OMIT** — empty / identity-only / missing invent-false locks fail closed.
- **L-CLI-PROBE** — `kms status` honesty banners locked in integration suite.

## Hygiene (`CRI-CLOUD-KMS-SOAK-BANNER-TLS-01`)

- **L-SOAK-CANDIDATE** — `isSoakPromotionCandidate` requires `mode:"live"` (fixture-mock / missing mode fail closed).
- **L-BANNER-AWS** — `backend:"aws"` omits mock≠live + LocalStack≠prod unless `localStack:true`.
- **L-CLOUD-VOCAB-NEARMISS-2** — `live AWS KMS` · `AWS KMS is live` · bare `GATE promoted` · `LocalStack is production` · `FIPS 140-3 validated module` · `mock is live` invent.
- **L-CLOUD-VOCAB-NEARMISS-3** — hyphenated `AWS-KMS is live` · `GATE was promoted` · `LocalStack is prod` / `equals production` · plural `FIPS 140-3 validated modules` invent.
- **L-CLOUD-VOCAB-NEARMISS-4** — `AWS KMS equals production|prod` · `LocalStack == production|prod` · `LocalStack equals prod` invent.
- **L-CLOUD-VOCAB-NEARMISS-5** — `AWS KMS =|== production|prod` invent.
- **L-CLOUD-VOCAB-NEARMISS-6** — `AWS KMS === production|prod` invent.
- **L-CLOUD-VOCAB-NEARMISS-7** — `AWS KMS ==== production|prod` invent.
- **L-CLOUD-VOCAB-NEARMISS-8** — `acts|runs|behaves as production|prod` · `will|shall|is going to be` · `=====` · `==== the production|prod`.
- **L-CLOUD-VOCAB-NEARMISS-9** — `becomes|remains|already is|serves as` · `======` · `===== the production|prod`.
- **L-CLOUD-VOCAB-NEARMISS-10** — `stays|must|should be|proves|turns into` · `=======` · `====== the production|prod`.
- **L-CLOUD-VOCAB-NEARMISS-11** — `will remain|is sure to be|already stays|proves to be` · `========` · `======= the production|prod`.
- **L-CLOUD-VOCAB-NEARMISS-12** — `ends up|has become|will stay|is bound to be|shall remain` · `=========` · `======== the production|prod`.
- **L-CLOUD-VOCAB-NEARMISS-13** — `comes out|turns out|finishes as|shall stay` · `==========` · `========= the production|prod`.

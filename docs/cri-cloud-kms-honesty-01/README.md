# CRI-CLOUD-KMS-HONESTY-01 — R10 cloud-kms mock≠live honesty

| Field | Value |
|---|---|
| Mission | Lock cloud-kms mock / LocalStack / FIPS honesty on custody, track status, soak, and CLI |
| CLI | `npm run pqc -- kms status` |
| Test | `npm run test:cloud-kms-honesty` |

## Non-claims

`cloud-kms-mock` ≠ live vendor custody · fixture-mock soak ≠ GATE `0.2.0-cloud` promotion · LocalStack ≠ customer AWS compliance · AWS/LocalStack wrap ≠ whole-product FIPS 140-3 · SoftHSM remains a software PKCS#11 fixture · no auto prod cert/key replace.

## Locks

- `assertCloudKmsHonesty` rejects `live:true` / `promotionEligible:true` / `liveServiceVerified:true` on mock/fixture-mock
- Rejects `gatePromoted:true` and `wholeProductFips1403Claimed:true`
- Per-note invent checks so shared honesty banners cannot mask co-present LIVE/FIPS/GATE invent

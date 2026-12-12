# CRI-OPENSSL-HONESTY-01 — R10 OpenSSL classical≠PQ honesty

| Field | Value |
|---|---|
| Mission | Lock OpenSSL classical probe / OQS detection as ≠ PQC execution / ≠ FIPS 140-3 module |
| CLI | `npm run pqc -- openssl probe` |
| HTTP | `GET /api/providers/openssl-probe` |
| Test | `npm run test:openssl-honesty` |

## Locks

- `pqcBackend=noble-post-quantum` (legacy alias `noble-fips-algorithms` ≠ FIPS 140-3)
- `fips1403ModuleValidated=false` · `oqsDetectionChangesDispatch=false`
- `executedThroughOpenSsl` only with `PQC_OPENSSL_PQ_EXEC=1`
- Shared banners + occurrence-local invent assert
- Control Center **OpenSSL probe (honesty)** panel

## Non-claims

Does **not** enable OpenSSL PQ exec by default, CAVP packs, whole-product FIPS, GATE cloud promote, remotes, or vendor PKCS#11.

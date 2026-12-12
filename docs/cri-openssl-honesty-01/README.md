# CRI-OPENSSL-HONESTY-01 — R10 OpenSSL classical≠PQ honesty

| Field | Value |
|---|---|
| Mission | Lock OpenSSL classical probe / OQS detection as ≠ PQC execution / ≠ FIPS 140-3 module |
| CLI | `npm run pqc -- openssl probe` |
| HTTP | `GET /api/providers/openssl-probe` |
| Test | `npm run test:openssl-honesty` · `npm run test:openssl-cli-honesty` |

## Locks

- `pqcBackend=noble-post-quantum` (legacy alias `noble-fips-algorithms` ≠ FIPS 140-3)
- `fips1403ModuleValidated=false` · `oqsDetectionChangesDispatch=false`
- `executedThroughOpenSsl` only with `PQC_OPENSSL_PQ_EXEC=1` or `true` (shared `isOpenSslPqExecOptIn`)
- Shared banners + occurrence-local invent assert (empty surface soft-omit rejected)
- Control Center **OpenSSL probe (honesty)** panel

## Hygiene (`CRI-OPENSSL-TLS-INVENT-HYGIENE-01` + `CRI-OPENSSL-TLS-INVENT-NEARMISS-01`)

- **L-OPENSSL-VOCAB-GAPS** / **L-OPENSSL-OPTIN-TOKEN-SPLIT** / **L-OPENSSL-ASSERT-SOFT-OMIT** closed in invent SoT + suite.
- **L-OPENSSL-ALT-NEGATION-VOCAB** — occurrence-local `never` / `without` / hyphenated `not-` (TLS parity).
- **L-OPENSSL-VOCAB-NEARMISS** — near-miss paraphrases invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-2** — next-layer paraphrases invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-3** — FIPS-first plural · `using an oqsprovider` · `your`/`their` PQC backend.
- Under-FIPS invent is **structural**: `module(s)` + optional aux/tense chain + `validated under FIPS 140-3` (not a tense enum); mid-chain `not`/`never`/`without`/`none`/`no longer` stay non-invent (**L-OPENSSL-STRUCTURAL-MID-NEGATION** + **L-OPENSSL-STRUCTURAL-DENIAL-NEARMISS**). Bare `yet` alone does **not** clear invent.
- **L-OPENSSL-STRUCTURAL-WINDOW** — punctuation / apostrophe / em-dash between `module(s)` and aux still invents.
- **L-OPENSSL-ASSERT-PROBE-SUITE** — probe-shaped missing invent flags fail-closed in suite.
- **L-OPENSSL-CLI-PROBE** — `openssl probe --format json` surfaces top-level `honestyId` / `honestyBanners` (custody CLI parity); locked in `tests/integration/openssl-cli-honesty.test.ts`.
- **L-OPENSSL-VOCAB-NEARMISS-4** — `serves as…PQC backend` · `utilizing oqsprovider…` · `provides PQ execution` invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-5** — `serving as…PQC backend` · British `utilises oqsprovider` · plural `provides PQ executions` invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-6** — imperative/US `utilise|utilizes|utilised|utilized oqsprovider` · `acts/functions as…PQC backend` invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-7** — `operates/works/constitutes as…PQC backend` · `constitutes the PQC backend` · `employing/utilising oqsprovider` invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-8** — `operates the/our PQC backend` (no `as`) · past `employed oqsprovider` invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-9** — `OpenSSL FIPS module (is) validated` · `oqsprovider changes (the) dispatch` · `is/equals/runs as (the) production PQC backend` · `default OpenSSL PQ execution (is) enabled` invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-10** — `OpenSSL FIPS module got|was|has been validated` · `OpenSSL runs as production PQC backend` invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-11** — `OpenSSL FIPS module will be validated` invent + suite locks.
- **L-OPENSSL-VOCAB-NEARMISS-12** — `shall|is going to be validated` · `remains validated` · `acts as (the) production PQC backend`.
- **L-OPENSSL-VOCAB-NEARMISS-13** — `becomes|stays|must be validated` · `serves|behaves as (the) production PQC backend`.
- **L-OPENSSL-VOCAB-NEARMISS-14** — `turns into|will remain|proves|already stays validated` · `turns into|will remain as|counts|qualifies as (the) production PQC backend`.
- **L-OPENSSL-VOCAB-NEARMISS-15** — `ends up|proves to be|will stay|is sure to be validated` · `ends up as|proves to be|will stay as|is essentially (the) production PQC backend`.
- **L-OPENSSL-VOCAB-NEARMISS-16** — `comes out|turns out|finishes as|shall stay validated` · `comes out as|turns out as|finishes as|shall stay as (the) production PQC backend`.

## Non-claims

Does **not** enable OpenSSL PQ exec by default, CAVP packs, whole-product FIPS, GATE cloud promote, remotes, or vendor PKCS#11.

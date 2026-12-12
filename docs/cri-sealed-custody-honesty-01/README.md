# CRI-SEALED-CUSTODY-HONESTY-01 — R10 sealed HSM/KMS honesty

| Field | Value |
|---|---|
| Mission | Lock `hsm-sealed` / `local-sealed-kms` as software SIMULATED backends and surface custody honesty via CLI/HTTP/Control Center |
| CLI | `npm run pqc -- custody status` |
| HTTP | `GET /api/custody/status` |
| Test | `npm run test:sealed-custody-honesty` |

## Non-claims

`hsm-sealed` ≠ hardware / HARDWARE-VERIFIED · `local-sealed-kms` ≠ cloud vendor / LIVE-SERVICE-VERIFIED · SoftHSM remains a software PKCS#11 fixture · cloud-kms-mock ≠ live · no whole-product FIPS 140-3 · no auto prod cert/key replace · no remotes.

## Surfaces

- Shared `assertSealedCustodyHonesty` + **claim-local** invent negation (distant `not` on another claim does not clear invent)
- `custodyStatusReport().sealedHsm` / `.localSealedKms`
- Control Center **Custody status (honesty)** — `assertCustodyHonestyPanelSafe` rejects inventing flags **and** inventing `honestyBanners` (incl. SoftHSM invent — **L-PANEL-BANNER-SOFTHSM-GAP**)
- Report demo HSM/KMS honesty banners

## Hygiene (`CRI-R10-CUSTODY-ASSERT-HYGIENE-01`)

- **L-SEALED-ASSERT-SOFT-OMIT** — empty / kind-only / missing invent-false locks fail closed.
- **L-SEALED-VOCAB-NEARMISS** — `hsm-sealed is live` · `sealed( custody)? serves as hardware` invent.
- **L-SEALED-NOTES-KIND-SOFT-OMIT** — notes-only without `kind` evaluates invent against both sealed kinds (cannot soft-pass kind-scoped invent).
- **L-SEALED-VOCAB-NEARMISS-2** — `hsm-sealed/sealed custody is (a) hardware (HSM)` · `acts as / equals hardware` · article-tolerant hardware-backed.
- **L-SEALED-VOCAB-NEARMISS-3** — `behaves as / == / equals a hardware` · `sealed custody acts as a hardware` · `local-sealed-kms is|acts|behaves as hardware`.
- **L-SEALED-VOCAB-NEARMISS-4** — `hsm-sealed|sealed custody works|functions as hardware` invent.
- **L-SEALED-VOCAB-NEARMISS-5** — `hsm-sealed|sealed custody works|functions like hardware` invent.
- **L-SEALED-VOCAB-NEARMISS-6** — `hsm-sealed|sealed custody works|functions similar to hardware` invent.
- **L-SEALED-VOCAB-NEARMISS-7** — `hsm-sealed|sealed custody works|functions similarly to hardware` invent.
- **L-SEALED-VOCAB-NEARMISS-8** — `behaves|acts|operates similarly to` · `is similar to` · `works|functions similarly as` · `behaves similar to` hardware.
- **L-SEALED-VOCAB-NEARMISS-9** — `becomes|remains` · `counts|qualifies as` · `is essentially` · `proves to be` hardware.
- **L-SEALED-VOCAB-NEARMISS-10** — `stays|must be|turns into|stays as` hardware · `becomes|stays|must be|turns into` hardware-backed.
- **L-SEALED-VOCAB-NEARMISS-11** — `will remain|already stays|is sure to be|has become` hardware · `will remain|already stays|is sure to be|proves` hardware-backed.
- **L-SEALED-VOCAB-NEARMISS-12** — `ends up|proves to be|will stay|shall remain` hardware · `ends up|proves to be|will stay|has become` hardware-backed.
- **L-SEALED-VOCAB-NEARMISS-13** — `comes out|turns out|finishes as|shall stay` hardware · `comes out|turns out|finishes as|shall stay` hardware-backed.
- **L-CLI-PROBE** — `custody status` honesty flags locked in integration suite.

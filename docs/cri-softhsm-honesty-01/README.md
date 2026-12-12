# CRI-SOFTHSM-HONESTY-01 — R10 SoftHSM ≠ hardware

| Field | Value |
|---|---|
| Mission | Lock SoftHSM as software PKCS#11 fixture — never hardware-backed / HARDWARE-VERIFIED / FIPS token |
| Test | `npm run test:softhsm-honesty` |
| Surfaces | `pkcs11CapabilityMatrix` · `custodyStatusReport` · `hsm probe` honesty banners |

## Non-claims

SoftHSM ≠ physical HSM · SoftHSM ML-KEM/ML-DSA unsupported · no whole-product FIPS 140-3 · vendor PKCS#11 / live soak remain external · does not gate Discovery→Plan maturity exits.

Assert edges: each note is checked alone (shared fixture note cannot mask co-present `HARDWARE-VERIFIED`); role whitelist is exactly `fixture` | `software-fixture` (rejects `hardware-fixture`).

## Hygiene (`CRI-R10-CUSTODY-ASSERT-HYGIENE-01`)

- **L-SOFTHSM-ASSERT-SOFT-OMIT** — empty `{}` fails closed.
- **L-SOFTHSM-PHYSICAL-HSM-WINDOW** — claim-local `not (a )?physical HSM` only.
- **L-SOFTHSM-VOCAB-NEARMISS** — `SoftHSM is hardware` / `FIPS token certified` invent.
- **L-SOFTHSM-VOCAB-NEARMISS-2** — `SoftHSM is (a|the) physical HSM` · `serves as / acts as / equals / = physical HSM` invent.
- **L-SOFTHSM-VOCAB-NEARMISS-3** — `serves/acts/behaves as hardware` · `equals/= hardware` · `is (a|the) hardware HSM` · article-tolerant hardware-backed · `provides hardware` · `token is FIPS certified` / `FIPS-certified token`.
- **L-SOFTHSM-VOCAB-NEARMISS-4** — `functions/works/constitutes as hardware|physical HSM` · `== hardware|physical HSM` · article on equals/provides · `is an hardware|physical HSM`.
- **L-SOFTHSM-VOCAB-NEARMISS-5** — `operates as hardware|physical HSM` · `represents hardware` · `constitutes hardware` (no required `as`) invent. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-6** — `operates hardware|physical HSM` without required `as` invent. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-7** — `SoftHSM running (as) hardware|physical HSM` invent. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-8** — `SoftHSM runs as hardware|physical HSM` invent. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-9** — `will|shall|is going to be` · `becomes|already is|remains` · `will run as` · `runs like` hardware|physical HSM. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-10** — `turns into` · `proves to be` · `must|should be` · `is essentially` · `counts|qualifies as` hardware|physical HSM. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-11** — `stays` · `remains as` · `will|must|should act as` · `stays as` hardware|physical HSM. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-12** — `will remain|already stays|is sure to be|has become` · `will stay as|proves as|ends up as` hardware|physical HSM. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-13** — `shall remain|is bound to be` · `will prove as|comes out as|turns out as|finishes as` hardware|physical HSM. SoftHSM≠hardware hold retained.
- **L-SOFTHSM-VOCAB-NEARMISS-14** — `comes out|turns out|finishes as|shall stay|is destined to be` hardware|physical HSM (no required middle `as`). SoftHSM≠hardware hold retained.
- **L-CLI-PROBE** — `hsm probe` honesty banners locked in integration suite.

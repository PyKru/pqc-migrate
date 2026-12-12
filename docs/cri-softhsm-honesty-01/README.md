# CRI-SOFTHSM-HONESTY-01 — R10 SoftHSM ≠ hardware

| Field | Value |
|---|---|
| Mission | Lock SoftHSM as software PKCS#11 fixture — never hardware-backed / HARDWARE-VERIFIED / FIPS token |
| Test | `npm run test:softhsm-honesty` |
| Surfaces | `pkcs11CapabilityMatrix` · `custodyStatusReport` · `hsm probe` honesty banners |

## Non-claims

SoftHSM ≠ physical HSM · SoftHSM ML-KEM/ML-DSA unsupported · no whole-product FIPS 140-3 · vendor PKCS#11 / live soak remain external · does not gate Discovery→Plan maturity exits.

Assert edges: each note is checked alone (shared fixture note cannot mask co-present `HARDWARE-VERIFIED`); role whitelist is exactly `fixture` | `software-fixture` (rejects `hardware-fixture`).

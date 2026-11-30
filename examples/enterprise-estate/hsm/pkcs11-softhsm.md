# PKCS#11 SoftHSM integration (software token)

This estate expects SoftHSM2 for classical RSA PKCS#11 drills.

```bash
export SOFTHSM2_CONF=$PWD/.pqc-migrate/softhsm/softhsm2.conf
npm run test:pkcs11
npm run pqc -- hsm probe
```

- SoftHSM is a **software** token — not hardware HSM validation.
- ML-KEM / ML-DSA are unsupported by SoftHSM2.
- Token files live under `.pqc-migrate/` (gitignored).

# Threat model

## Assets

- Long-lived confidential data protected today by RSA key transport
- Private keys (RSA, ML-KEM, ML-DSA)
- Certificates and trust anchors
- Migration audit trails

## Adversaries

1. **Harvest-now-decrypt-later:** Adversary records RSA-protected traffic/data today and decrypts later with a cryptographically relevant quantum computer (CRQC).
2. **Active protocol attacker:** Attempts downgrade from negotiated PQ/hybrid to classical-only.
3. **Insider / operator error:** Accidental destructive re-encryption or key deletion.
4. **Supply-chain:** Compromised crypto library or provider.

## Assumptions

- Classical RSA-2048 remains computationally hard for classical adversaries in the near term; the migration driver is **quantum vulnerability**, not a claim of universal classical break.
- Operators can authorize staged migrations and retain backups.
- Providers supply correct implementations of FIPS 203/204 primitives.

## Mitigations

| Threat | Control |
|--------|---------|
| HNDL | Hybrid dual wrap (RSA + ML-KEM) for new writes; prioritize long-lived data |
| Downgrade | Policy engine; explicit logged fallbacks only |
| Destructive ops | Dry-run default; explicit `--authorize` / UI confirm |
| Key exposure | Dashboard shows public material only; CLI redacts secrets |
| Bad crypto | No custom primitives; noble + Node OpenSSL |

## Out of scope (v1)

- Physical HSM compromise
- Side-channel analysis of JS implementations in multi-tenant hosts (document limitation)
- Nation-state classical cryptanalysis of AES-256

# Security Policy

## Reporting a vulnerability

Please report security issues privately to the maintainers. Do not open public issues that disclose exploitable flaws in key handling, migration tooling, or cryptographic composition.

## Security principles

- This project **does not invent** cryptographic algorithms.
- Cryptographic operations use vetted libraries implementing NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and classical algorithms via platform crypto (Node.js OpenSSL).
- RSA-2048 is treated as **vulnerable to sufficiently capable quantum computers** (harvest-now-decrypt-later risk). This project does **not** claim RSA-2048 is universally cracked today.
- Private keys must never appear in logs, telemetry, dashboards, or unprotected temporary storage.
- Migration operations are **non-destructive by default** and require **explicit authorization** for key rotation, certificate replacement, and data re-encryption.
- Algorithm downgrades must be explicit, logged, and policy-governed — never silent.

## Scope of security claims

Using standardized algorithms does **not** by itself make a deployment FIPS-validated, certified, or compliant. Operators must select validated modules and configurations for regulated environments.

## Supported versions

Security fixes target the `main` branch of this repository.

## Automated scanning

CI runs coverage, SCA, SAST, secret detection, IaC, vulnerability scanning, and DAST. IAST is out of scope for OSS CI (use an enterprise agent in pilot environments). See [`docs/security/security-scanning.md`](./docs/security/security-scanning.md).

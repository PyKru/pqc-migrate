# OpenSSL integration

PQC Migrate uses OpenSSL for classical RSA/AES/X25519 via Node's OpenSSL-linked `crypto` and the `openssl` CLI for certificate lab minting.

## Commands

```bash
npm run pqc -- openssl probe
```

## Tested

- OpenSSL 3.x CLI `genrsa` / `req -x509` for classical lab certs
- Node process `process.versions.openssl`

## Not claimed

- Built-in ML-KEM in system OpenSSL 3.0 without oqs-provider
- FIPS 140-3 validation of the whole product

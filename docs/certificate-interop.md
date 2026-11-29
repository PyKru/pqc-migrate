# Certificate interoperability evidence

## Scope

Automated harness: `runCertificateInteropHarness()` in `infrastructure/certificates/interop.ts`.

Covered today:

- Self-signed RSA-2048 / 3072 / 4096 leaf mint + parse (OpenSSL + Node `X509Certificate`)
- Inventory fingerprinting and KeyObject-safe public key handling
- Lifecycle classification for near-expiry classical renewal planning
- TLS hybrid stack matrix completeness (OpenSSL, nginx, HAProxy, BoringSSL, Go, JSSE)

Explicitly **not** claimed:

- Public CA issuance of ML-DSA / hybrid certificates
- Browser trust for PQ leaf certificates
- Production handshake success for hybrid KEX on every vendor build

## Operator pilot steps (beyond harness)

1. Obtain a CA-issued classical cert for the existing SAN set (baseline).
2. Lab-test any experimental hybrid/PQ cert against the exact TLS terminator build.
3. Canary only after client + load-balancer interop sign-off.
4. Never auto-replace production certificates from this framework.

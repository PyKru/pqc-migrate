# Certificate interoperability evidence

## Scope

Automated harness: `runCertificateInteropHarness()` in `infrastructure/certificates/interop.ts`.

Covered today:

- Self-signed RSA-2048 / 3072 / 4096 leaf mint + parse (OpenSSL + Node `X509Certificate`)
- Inventory fingerprinting and KeyObject-safe public key handling
- Lifecycle classification for near-expiry classical renewal planning
- TLS hybrid stack matrix completeness (OpenSSL, nginx, HAProxy, BoringSSL, Go, JSSE)
- **Hybrid PQ binding**: classical X.509 + ML-DSA signature committing to cert fingerprint and PQ SPKI, with **pinned** production verify (`hybrid-binding.ts`)
- OpenSSL provider probe (classical RSA-OAEP / AES-GCM / X25519 via OpenSSL-linked crypto)

Explicitly **not** claimed:

- Universal public-CA issuance of native ML-DSA leaves (still operator/CA specific — hybrid binding is the migration path)
- Browser trust for PQ-only leaf certificates
- Production handshake success for hybrid KEX on every vendor build

## Operator pilot steps (beyond harness)

1. Obtain a CA-issued classical cert for the existing SAN set (baseline).
2. Lab-test any experimental hybrid/PQ cert against the exact TLS terminator build.
3. Canary only after client + load-balancer interop sign-off.
4. Never auto-replace production certificates from this framework.

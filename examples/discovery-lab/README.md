# Synthetic discovery lab

Labeled **synthetic** fixtures for `npm run demo:discovery` / `pqc discovery run`.

Contains: RSA + ECDSA certificates, secret-safe PKCS#12 cert-bag-only fixtures (`pkcs12/`), SSH public keys + config, Kubernetes TLS Secret manifests, nginx/HAProxy TLS terminator configs, Apache/httpd TLS config, public-only JWKS (`jwks/keys.jwks`), TypeScript crypto API samples (incl. sized ML-KEM string fixtures for RI binding), dependency manifests, passive telemetry samples.

Used by CRI-DISCOVERY-PLAN-GOLDEN-PATH-01, CRI-DISCOVERY-RI-BINDING-01, and CRI-ENTERPRISE-TRANSFORM-03 multi-collector fixture estates (local/offline only; includes source-code, dependencies, and passive-telemetry fixtures — passive ≠ live capture).

Not a real enterprise estate. PKCS#12 fixtures are empty-password **cert-only** (`-nokeys`) — never private/secret key material.

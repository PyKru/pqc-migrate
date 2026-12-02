# Interoperability (v0.1.0) — tested combinations

Only combinations with automated evidence are listed as **tested**.

| Combination | Test evidence | Notes |
|-------------|---------------|-------|
| ML-KEM-512/768/1024 round-trip (noble) | `selftest`, gate pqc, locked deterministic KATs | Shared-secret agreement; fixtures under `gates/pqc-correctness/fixtures/` |
| ML-DSA-44/65/87 sign/verify + tamper reject | `selftest`, locked deterministic KATs | `extraEntropy=false` digests locked |
| Hybrid envelope RSA-OAEP + ML-KEM + AES-GCM | unit + E2E | prefer rsa\|pq exclusive |
| X25519 + ML-KEM HKDF combiner | locked hybrid-combiner KATs (≥4) | Not naive concat |
| noble encapsulate ↔ sealed-HSM decapsulate | gate pqc (512/768/1024) | Same ML-KEM material path |
| SoftHSM PKCS#11 RSA-SHA256 sign/verify | integration pkcs11 | Classical only |
| X.509 RSA-2048/3072/4096 + ECC inventory | E2E estate | Public key ≠ signature alg fields |

## Not tested / unsupported (honest)

| Combination | Status |
|-------------|--------|
| Independent ML-KEM (`mlkem` JS) ↔ noble | `npm run interop:external` — both directions for 512/768/1024 |
| Independent ML-DSA (`mldsa-wasm`) ↔ noble | same program — both directions for 44/65/87 |
| OpenSSL OQS PQ provider | lifecycle ladder via `evaluateOpenSslOqsExecution()` — `not_detected`/`detected` without execution; `pass` only with `PQC_OPENSSL_PQ_EXEC=1` + working encap (see `docs/providers/oqs-capability-boundary.md`) |
| SoftHSM ML-KEM/ML-DSA | unsupported by SoftHSM |
| Public CA PQ leaf issuance | operator pilot |
| Custom TLS hybrid handshake injection | out of scope (no custom TLS) |

## Downgrade resistance

Policy engine denies silent algorithm downgrades; explicit allowlist + reason required (`CONTRACTS.md`).

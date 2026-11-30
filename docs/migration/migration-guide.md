# Migration guide

## Principles

1. Discover first (read-only).
2. Assess risk with a transparent scoring model.
3. Plan hybrid coexistence before PQ-only.
4. Simulate, then execute with explicit authorization.
5. Validate recoverability before retiring RSA paths.
6. Never invalidate certificates automatically.

## Recommended phases

| Phase | Writes | Reads | When |
|-------|--------|-------|------|
| `rsa-legacy` | RSA wrap | RSA | Inventory only |
| `hybrid-dual` | RSA + ML-KEM | Either | Default production cutover |
| `pq-primary` | RSA + ML-KEM | Prefer PQ | Most clients upgraded |
| `pq-only` | ML-KEM only | PQ | All consumers validated |

## CLI quick start

```bash
npm run pqc -- discover --path ./examples/sample-estate
npm run pqc -- assess --path ./examples/sample-estate
npm run pqc -- migration simulate --message "pilot record"
npm run pqc -- migration execute --message "pilot record" --authorize YES
```

## Distinguishing use cases

| Use case | Migration approach |
|----------|-------------------|
| RSA key transport / envelope wrap | Hybrid KEM re-wrap of DEK |
| RSA direct encryption of small payloads | Re-seal under envelope encryption |
| RSA digital signatures | Dual-sign (RSA-PSS + ML-DSA); retire RSA sigs later |
| RSA certificates | Inventory → compatible CA/client assessment → hybrid/PQ certs where supported |

Changing a signature algorithm does **not** migrate historical ciphertext. Changing a certificate does **not** protect previously recorded RSA-wrapped data.

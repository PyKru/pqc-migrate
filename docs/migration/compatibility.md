# Compatibility matrix (v1)

| Client capability | Server / library mode | Result |
|-------------------|-----------------------|--------|
| RSA-OAEP unwrap only | `rsa-legacy` | Compatible |
| RSA-OAEP unwrap only | `hybrid-dual` / `pq-primary` | Compatible if client understands DualSeal/PQMF envelope RSA path |
| ML-KEM unwrap | `hybrid-dual` / `pq-primary` / `pq-only` | Compatible |
| RSA-only unwrap | `pq-only` | **Breaks** — do not enable until inventory cleared |
| RSA-PSS verify | hybrid signatures | Accepts RSA half |
| ML-DSA verify | hybrid signatures | Accepts PQ half |

## Explicit limitations

- Native OS/browser trust stores may not accept PQ certificates yet — do not force unsupported certs into production chains.
- Custom TLS hybrids outside IETF/stack support are out of scope.
- Silent security downgrades are forbidden; fallbacks require policy.

## Testing expectation

Every phase change should run:

1. Round-trip encrypt/decrypt
2. RSA-path-only decrypt (when present)
3. PQ-path-only decrypt (when present)
4. Dual signature verify with `require=any`

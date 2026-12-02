# Cryptographic standards

| Algorithm | Standard | Role in this framework |
|-----------|----------|------------------------|
| ML-KEM-512/768/1024 | FIPS 203 | Post-quantum key establishment |
| ML-DSA-44/65/87 | FIPS 204 | Post-quantum signatures |
| SLH-DSA | FIPS 205 | Evaluated / optional signatures |
| RSA-OAEP (SHA-256) | SP 800-56B / PKCS #1 | Legacy key transport during hybrid |
| RSA-PSS (SHA-256) | FIPS 186-5 / PKCS #1 | Legacy signatures during hybrid |
| AES-256-GCM | SP 800-38D | Symmetric authenticated encryption |
| HKDF-SHA-256 | SP 800-56C | Key derivation for PQ DEK wrap / hybrid-KEM combiner |
| X25519 | RFC 7748 | Classical ECDH component of hybrid KEM |

## Hybrid KEM combiner

X25519 + ML-KEM shared secrets are combined with **HKDF-SHA-256** under domain
`pqmf/hybrid-kem/x25519-mlkem/v1` (see `core/crypto/hybrid-kem-ecdh.ts`).
Fixed vectors in `core/crypto/hybrid-vectors.ts` and locked JSON under
`gates/pqc-correctness/fixtures/hybrid-combiner.kat.json` prove the combiner is **not**
naive concatenation of the two shared secrets. Deterministic ML-KEM / ML-DSA KATs for
all parameter sets are likewise locked under that fixtures directory (KATs ≠ FIPS).

## Implementations (v1)

- `@noble/post-quantum` — ML-KEM, ML-DSA (auditable JS)
- `@noble/curves` — X25519
- Node.js `crypto` (OpenSSL) — RSA, AES-GCM, SHA-256, scrypt, CSPRNG

## Claims we do not make

- Whole-framework FIPS 140-3 validation
- Automatic regulatory compliance from algorithm choice alone
- That RSA-2048 is classically broken today
- That an evidence pack replaces an independent external audit attestation
- That operator-selected `elevated` / `emergency` risk posture is cryptographic proof of a classical RSA break (rumor ≠ evidence; see [`skills/rsa-urgency-readiness/SKILL.md`](../../skills/rsa-urgency-readiness/SKILL.md) and [`threat-model.md`](../design/threat-model.md) §5.1)

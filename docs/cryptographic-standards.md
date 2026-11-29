# Cryptographic standards

| Algorithm | Standard | Role in this framework |
|-----------|----------|------------------------|
| ML-KEM-512/768/1024 | FIPS 203 | Post-quantum key establishment |
| ML-DSA-44/65/87 | FIPS 204 | Post-quantum signatures |
| SLH-DSA | FIPS 205 | Evaluated / optional signatures |
| RSA-OAEP (SHA-256) | SP 800-56B / PKCS #1 | Legacy key transport during hybrid |
| RSA-PSS (SHA-256) | FIPS 186-5 / PKCS #1 | Legacy signatures during hybrid |
| AES-256-GCM | SP 800-38D | Symmetric authenticated encryption |
| HKDF-SHA-256 | SP 800-56C | Key derivation for PQ DEK wrap |

## Implementations (v1)

- `@noble/post-quantum` — ML-KEM, ML-DSA (auditable JS)
- Node.js `crypto` (OpenSSL) — RSA, AES-GCM, SHA-256, CSPRNG

## Claims we do not make

- Whole-framework FIPS 140-3 validation
- Automatic regulatory compliance from algorithm choice alone
- That RSA-2048 is classically broken today

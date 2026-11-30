# Passive TLS protocol semantics

- **TLS version:** from handshake telemetry only — never from configured min/max.
- **Cipher suite:** preserved exactly; TLS 1.3 suites do **not** imply key exchange.
- **Key exchange:** selected group/curve when present; TLS 1.2 may infer classical KEX class from cipher; advertised groups ≠ selected.
- **Signatures:** certificate public-key algorithm ≠ certificate signature algorithm ≠ selected signature scheme.
- **Hybrid / PQC:** only when selected group telemetry establishes it (e.g. `X25519MLKEM768`).
- **SNI:** client-provided metadata, not proof of certificate identity alone.
- **JA3/JA4:** supporting fingerprint only.

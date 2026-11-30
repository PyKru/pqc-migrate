# Passive TLS protocol semantics

- **TLS version:** from handshake telemetry only — never from configured min/max.
- **Cipher suite:** preserved exactly; TLS 1.3 suites do **not** imply key exchange.
- **Key exchange:** selected group/curve when present; TLS 1.2 may infer classical KEX class from cipher; advertised groups ≠ selected.
- **Offered groups:** ClientHello lists retained on `advertisedKeyExchangeGroups` / asset `offeredKeyExchangeGroups`; never copied into selected or negotiated fields.
- **Negotiated key exchange:** recorded only when a selected group is present **and** handshake status is `established`.
- **Signatures:** certificate public-key algorithm ≠ certificate signature algorithm ≠ selected signature scheme (`negotiatedSignatureScheme`).
- **Hybrid / PQC:** only when selected group telemetry establishes it (e.g. `X25519MLKEM768`) under an established handshake.
- **Certificate vs KEX:** certificate public-key algorithm never overwrites negotiated key exchange (SEM-02).
- **SNI:** client-provided metadata, not proof of certificate identity alone.
- **JA3/JA4:** supporting fingerprint only.

See also [`passive-network-cryptographic-semantics.md`](./passive-network-cryptographic-semantics.md).

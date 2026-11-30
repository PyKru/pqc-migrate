# Passive accuracy report

## Correct behaviors verified

- Negotiated vs missing fields handled conservatively.
- TLS 1.3 cipher ≠ key exchange.
- NetFlow port 443 ≠ TLS handshake.
- JA3-only ≠ negotiated configuration.
- Multi-sensor provenance retained.
- Passive-only services enter inventory without active allowlist.

## Residual risk

- Zeek/Suricata field names vary by version — unknown fields stay unknown.
- Correlation by 5-tuple without UID can over/under-merge under NAT.
- Hybrid group string parsing is heuristic on identifier text, not a cryptographic proof.

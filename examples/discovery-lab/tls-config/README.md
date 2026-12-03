# Discovery lab — TLS terminator configuration (CRI-COLLECT-03)

Synthetic nginx / HAProxy configs for the `tls-config` collector.

- Declares protocols / ciphers / certificate **path refs** only.
- Does **not** contain real private keys.
- Path refs are **not** opened by the collector (configuration declared ≠ cert metadata observed).
- Not a live probe or negotiated-handshake inventory.
